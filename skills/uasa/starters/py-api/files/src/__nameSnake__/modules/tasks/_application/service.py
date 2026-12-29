from uuid import UUID

from {{nameSnake}}.shared.app_error import AppError

from .._domain.task import Task, complete_task, create_task
from .ports import Clock, IdGenerator, TaskRepository


class TaskService:
    def __init__(self, tasks: TaskRepository, now: Clock, new_id: IdGenerator) -> None:
        self._tasks = tasks
        self._now = now
        self._new_id = new_id

    def create(self, title: str) -> Task:
        task = create_task(id=self._new_id(), title=title, now=self._now())
        self._tasks.save(task)
        return task

    def complete(self, task_id: UUID) -> Task:
        task = self._tasks.find_by_id(task_id)
        if task is None:
            raise AppError("not_found", "task_not_found", "There is no such task.")
        completed = complete_task(task, self._now())
        self._tasks.save(completed)
        return completed

    def list(self) -> list[Task]:
        return self._tasks.list()
