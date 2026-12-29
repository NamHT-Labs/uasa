from datetime import UTC, datetime
from uuid import UUID

import pytest

from {{nameSnake}}.modules.tasks._domain.task import (
    MAX_TITLE_LENGTH,
    Task,
    complete_task,
    create_task,
)
from {{nameSnake}}.shared.app_error import AppError

NOW = datetime(2026, 1, 2, tzinfo=UTC)
LATER = datetime(2026, 1, 3, tzinfo=UTC)
ID = UUID(int=1)


def create(title: str) -> Task:
    return create_task(id=ID, title=title, now=NOW)


def test_starts_open_with_a_trimmed_title() -> None:
    assert create("  Write tests ") == Task(id=ID, title="Write tests", created_at=NOW, completed_at=None)


@pytest.mark.parametrize("title", ["", "   ", "x" * (MAX_TITLE_LENGTH + 1)])
def test_rejects_an_empty_or_too_long_title(title: str) -> None:
    with pytest.raises(AppError) as error:
        create(title)
    assert error.value.code == "task_title_invalid"


def test_can_be_completed_once() -> None:
    completed = complete_task(create("x"), LATER)
    assert completed.completed_at == LATER
    with pytest.raises(AppError) as error:
        complete_task(completed, LATER)
    assert error.value.code == "task_already_completed"
