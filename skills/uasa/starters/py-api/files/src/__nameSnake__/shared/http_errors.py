import logging
from collections.abc import Mapping, Sequence

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from {{nameSnake}}.shared.app_error import AppError, ErrorKind

logger = logging.getLogger(__name__)

MAX_BODY_BYTES = 1024 * 1024

STATUS: dict[ErrorKind, int] = {"invalid": 422, "forbidden": 403, "not_found": 404, "conflict": 409}
# For an HTTPException. Any other status is invalid_request below 500, and internal_error from 500 on.
HTTP_CODES = {
    401: "unauthorized",
    403: "forbidden",
    404: "not_found",
    409: "conflict",
    429: "too_many_requests",
    503: "unavailable",
}


def _answer(
    status: int,
    code: str,
    message: str,
    details: Sequence[object] = (),
    headers: Mapping[str, str] | None = None,
) -> JSONResponse:
    error: dict[str, object] = {"code": code, "message": message}
    if details:
        error["details"] = list(details)
    return JSONResponse({"error": error}, status_code=status, headers=headers)


def add_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    def expected(_request: Request, error: AppError) -> JSONResponse:
        return _answer(STATUS[error.kind], error.code, error.message)

    @app.exception_handler(RequestValidationError)
    def invalid(_request: Request, error: RequestValidationError) -> JSONResponse:
        details = [{"path": ".".join(map(str, e["loc"])), "message": e["msg"]} for e in error.errors()]
        return _answer(400, "invalid_request", "The request is not valid.", details)

    @app.exception_handler(HTTPException)
    def http(request: Request, error: HTTPException) -> JSONResponse:
        status = error.status_code
        code = HTTP_CODES.get(status, "invalid_request" if status < 500 else "internal_error")
        if status == 404 and "endpoint" not in request.scope:  # no route matched
            code = "route_not_found"
        return _answer(status, code, str(error.detail), headers=error.headers)

    @app.exception_handler(Exception)
    def unexpected(_request: Request, error: Exception) -> JSONResponse:
        logger.error("unexpected error", exc_info=error)
        return _answer(500, "internal_error", "Something went wrong.")


class BodyLimit:
    """Answers 413 to a larger body, with or without a Content-Length. The body is held in memory,
    so a route that takes uploads needs another way.
    """

    def __init__(self, app: ASGIApp, max_bytes: int) -> None:
        self._app = app
        self._max_bytes = max_bytes

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self._app(scope, receive, send)
            return
        body = bytearray()
        more = True
        while more:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            body += message.get("body", b"")
            more = message.get("more_body", False)
            if len(body) > self._max_bytes:
                too_large = _answer(413, "request_too_large", "The request is too large.")
                await too_large(scope, receive, send)
                return

        read: list[Message] = [{"type": "http.request", "body": bytes(body), "more_body": False}]

        async def replay() -> Message:
            return read.pop() if read else await receive()

        await self._app(scope, replay, send)
