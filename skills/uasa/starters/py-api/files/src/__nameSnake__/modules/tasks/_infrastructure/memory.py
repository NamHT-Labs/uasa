from collections.abc import Callable
from threading import Lock
from uuid import UUID

from .._application.ports import TaskRepository
from .._domain.task import Task


class InMemoryTaskRepository(TaskRepository):
    """For tests and the first days of a project. The data is gone after a restart."""

    def __init__(self) -> None:
        self._tasks: dict[UUID, Task] = {}
        self._lock = Lock()

    def save(self, task: Task) -> None:
        self._tasks[task.id] = task

    def update(self, task_id: UUID, change: Callable[[Task], Task]) -> Task | None:
        with self._lock:
            task = self._tasks.get(task_id)
            if task is None:
                return None
            self._tasks[task_id] = changed = change(task)
            return changed

    def list(self) -> list[Task]:
        return list(self._tasks.values())
