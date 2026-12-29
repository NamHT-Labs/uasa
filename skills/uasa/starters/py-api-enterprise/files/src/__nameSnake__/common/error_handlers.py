import logging
from collections.abc import Sequence

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from {{nameSnake}}.common.exceptions import AppError, ErrorKind

logger = logging.getLogger(__name__)

STATUS: dict[ErrorKind, int] = {"invalid": 422, "forbidden": 403, "not_found": 404, "conflict": 409}


def _answer(status: int, code: str, message: str, details: Sequence[object] = ()) -> JSONResponse:
    error: dict[str, object] = {"code": code, "message": message}
    if details:
        error["details"] = list(details)
    return JSONResponse({"error": error}, status_code=status)


def add_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    def expected(_request: Request, error: AppError) -> JSONResponse:
        return _answer(STATUS[error.kind], error.code, error.message)

    @app.exception_handler(RequestValidationError)
    def invalid(_request: Request, error: RequestValidationError) -> JSONResponse:
        details = [{"path": ".".join(map(str, e["loc"])), "message": e["msg"]} for e in error.errors()]
        return _answer(400, "invalid_request", "The request is not valid.", details)

    @app.exception_handler(HTTPException)
    def http(_request: Request, error: HTTPException) -> JSONResponse:
        code = "route_not_found" if error.status_code == 404 else "invalid_request"
        return _answer(error.status_code, code, str(error.detail))

    @app.exception_handler(Exception)
    def unexpected(_request: Request, error: Exception) -> JSONResponse:
        logger.error("unexpected error", exc_info=error)
        return _answer(500, "internal_error", "Something went wrong.")
