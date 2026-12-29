from collections.abc import Callable
from datetime import datetime
from uuid import UUID

from {{nameSnake}}.common.exceptions import AppError

from ..constants import NOT_FOUND
from ..entities.task import Task, complete_task
from ..repositories.task_repository import TaskRepository
from ..validators.task_validator import valid_title


class TaskService:
    def __init__(
        self, tasks: TaskRepository, now: Callable[[], datetime], new_id: Callable[[], UUID]
    ) -> None:
        self._tasks = tasks
        self._now = now
        self._new_id = new_id

    def create(self, title: str) -> Task:
        task = Task(id=self._new_id(), title=valid_title(title), created_at=self._now())
        self._tasks.save(task)
        return task

    def complete(self, task_id: UUID) -> Task:
        task = self._tasks.find_by_id(task_id)
        if task is None:
            raise AppError("not_found", NOT_FOUND, "There is no such task.")
        completed = complete_task(task, self._now())
        self._tasks.save(completed)
        return completed

    def list(self) -> list[Task]:
        return self._tasks.list()
