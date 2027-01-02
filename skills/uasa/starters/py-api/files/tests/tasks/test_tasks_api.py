from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from {{nameSnake}}.main import create_app


@pytest.fixture
def client() -> TestClient:
    return TestClient(create_app())


def test_creates_lists_and_completes_a_task(client: TestClient) -> None:
    created = client.post("/tasks", json={"title": "Write tests"})
    assert created.status_code == 201

    completed = client.post(f"/tasks/{created.json()['id']}/complete")
    assert completed.json()["completed_at"] is not None
    assert client.get("/tasks").json() == {"items": [completed.json()]}

    again = client.post(f"/tasks/{created.json()['id']}/complete")
    assert (again.status_code, again.json()["error"]["code"]) == (409, "task_already_completed")


@pytest.mark.parametrize(
    ("path", "body", "status", "code"),
    [
        ("/tasks", {}, 400, "invalid_request"),
        ("/tasks", {"title": " "}, 422, "task_title_invalid"),
        ("/tasks/1/complete", None, 400, "invalid_request"),
        (f"/tasks/{uuid4()}/complete", None, 404, "task_not_found"),
        ("/nothing", None, 404, "route_not_found"),
    ],
)
def test_failures_have_a_stable_code(
    client: TestClient, path: str, body: dict[str, str] | None, status: int, code: str
) -> None:
    response = client.post(path, json=body)
    assert (response.status_code, response.json()["error"]["code"]) == (status, code)


def test_refuses_text_that_no_answer_could_hold(client: TestClient) -> None:
    # A lone surrogate is valid JSON. Once stored, it would break every later list of tasks.
    body = b'{"title": "\\ud800"}'
    response = client.post("/tasks", content=body, headers={"content-type": "application/json"})
    assert (response.status_code, response.json()["error"]["code"]) == (400, "invalid_request")
    assert client.get("/tasks").json() == {"items": []}
