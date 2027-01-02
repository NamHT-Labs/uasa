from collections.abc import Callable
from typing import Protocol
from uuid import UUID

from ..entities.task import Task


class TaskRepository(Protocol):
    """What the module needs from a store."""

    def save(self, task: Task) -> None: ...

    def update(self, task_id: UUID, change: Callable[[Task], Task]) -> Task | None:
        """Reads, changes and saves as one step, so that nobody writes in between.

        None if there is no such task. If `change` raises, nothing is saved.
        """
        ...

    def list(self) -> list[Task]:
        """Oldest first."""
        ...
