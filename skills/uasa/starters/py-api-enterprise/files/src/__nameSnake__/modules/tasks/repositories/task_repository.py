from typing import Protocol
from uuid import UUID

from ..entities.task import Task


class TaskRepository(Protocol):
    """What the module needs from a store."""

    def save(self, task: Task) -> None: ...

    def find_by_id(self, task_id: UUID) -> Task | None: ...

    def list(self) -> list[Task]:
        """Oldest first."""
        ...
