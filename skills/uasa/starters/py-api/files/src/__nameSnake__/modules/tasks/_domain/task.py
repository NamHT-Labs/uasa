from dataclasses import dataclass, replace
from datetime import datetime
from uuid import UUID

from {{nameSnake}}.shared.app_error import AppError

MAX_TITLE_LENGTH = 200


@dataclass(frozen=True, slots=True)
class Task:
    id: UUID
    title: str
    created_at: datetime
    completed_at: datetime | None = None


def create_task(*, id: UUID, title: str, now: datetime) -> Task:
    title = title.strip()
    if not 1 <= len(title) <= MAX_TITLE_LENGTH:
        raise AppError("invalid", "task_title_invalid", f"A title has 1 to {MAX_TITLE_LENGTH} characters.")
    return Task(id=id, title=title, created_at=now)


def complete_task(task: Task, now: datetime) -> Task:
    if task.completed_at is not None:
        raise AppError("conflict", "task_already_completed", "The task is already completed.")
    return replace(task, completed_at=now)
