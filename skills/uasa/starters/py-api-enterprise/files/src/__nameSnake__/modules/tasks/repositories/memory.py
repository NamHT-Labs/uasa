from uuid import UUID

from ..entities.task import Task
from .task_repository import TaskRepository


class InMemoryTaskRepository(TaskRepository):
    """For tests and the first days of a project. The data is gone after a restart."""

    def __init__(self) -> None:
        self._tasks: dict[UUID, Task] = {}

    def save(self, task: Task) -> None:
        self._tasks[task.id] = task

    def find_by_id(self, task_id: UUID) -> Task | None:
        return self._tasks.get(task_id)

    def list(self) -> list[Task]:
        return list(self._tasks.values())
