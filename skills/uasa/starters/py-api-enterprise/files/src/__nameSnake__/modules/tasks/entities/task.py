from dataclasses import dataclass, replace
from datetime import datetime
from uuid import UUID

from {{nameSnake}}.common.exceptions import AppError

from ..constants import ALREADY_COMPLETED


@dataclass(frozen=True, slots=True)
class Task:
    id: UUID
    title: str
    created_at: datetime
    completed_at: datetime | None = None


def complete_task(task: Task, now: datetime) -> Task:
    if task.completed_at is not None:
        raise AppError("conflict", ALREADY_COMPLETED, "The task is already completed.")
    return replace(task, completed_at=now)
