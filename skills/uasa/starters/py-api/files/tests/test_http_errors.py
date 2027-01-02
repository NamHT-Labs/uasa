import asyncio

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from starlette.types import Message

from {{nameSnake}}.main import create_app


@pytest.mark.parametrize(
    ("status", "code"),
    [
        (401, "unauthorized"),
        (404, "not_found"),
        (418, "invalid_request"),
        (429, "too_many_requests"),
        (502, "internal_error"),
        (503, "unavailable"),
    ],
)
def test_an_http_error_of_a_route_keeps_its_headers_and_says_what_happened(status: int, code: str) -> None:
    app = create_app()

    @app.get("/refuses")
    def refuses() -> None:
        raise HTTPException(status, "No.", headers={"Retry-After": "5"})

    response = TestClient(app).get("/refuses")
    assert (response.status_code, response.json()["error"]["code"]) == (status, code)
    assert response.headers["retry-after"] == "5"


def test_a_wrong_method_names_the_allowed_one() -> None:
    response = TestClient(create_app()).put("/health")
    assert response.status_code == 405
    assert "GET" in response.headers.get("allow", "")


def test_an_unexpected_failure_says_nothing_about_itself() -> None:
    app = create_app()

    @app.get("/fails")
    def fails() -> None:
        raise RuntimeError("password=hunter2")

    response = TestClient(app, raise_server_exceptions=False).get("/fails")
    assert response.status_code == 500
    assert response.json() == {"error": {"code": "internal_error", "message": "Something went wrong."}}


def test_stops_reading_a_body_above_the_limit_that_has_no_content_length() -> None:
    pieces = [b"x" * 65_536] * 32  # 2 MiB
    sent: list[Message] = []

    async def receive() -> Message:
        return {"type": "http.request", "body": pieces.pop(), "more_body": bool(pieces)}

    async def send(message: Message) -> None:
        sent.append(message)

    headers = [(b"content-type", b"application/json")]
    scope = {"type": "http", "method": "POST", "path": "/tasks", "query_string": b"", "headers": headers}
    asyncio.run(create_app()(scope, receive, send))

    assert sent[0]["status"] == 413
    assert pieces, "the rest of the body was read too"
