from datetime import UTC, datetime
from uuid import UUID

import pytest

from {{nameSnake}}.common.exceptions import AppError
from {{nameSnake}}.modules.tasks.constants import MAX_TITLE_LENGTH
from {{nameSnake}}.modules.tasks.entities.task import Task, complete_task
from {{nameSnake}}.modules.tasks.validators.task_validator import valid_title

NOW = datetime(2026, 1, 2, tzinfo=UTC)
LATER = datetime(2026, 1, 3, tzinfo=UTC)


def test_a_title_is_trimmed() -> None:
    assert valid_title("  Write tests ") == "Write tests"


@pytest.mark.parametrize("title", ["", "   ", "x" * (MAX_TITLE_LENGTH + 1)])
def test_rejects_an_empty_or_too_long_title(title: str) -> None:
    with pytest.raises(AppError) as error:
        valid_title(title)
    assert error.value.code == "task_title_invalid"


def test_can_be_completed_once() -> None:
    completed = complete_task(Task(id=UUID(int=1), title="x", created_at=NOW), LATER)
    assert completed.completed_at == LATER
    with pytest.raises(AppError) as error:
        complete_task(completed, LATER)
    assert error.value.code == "task_already_completed"
