from collections.abc import Callable
from datetime import datetime
from typing import Protocol
from uuid import UUID

from .._domain.task import Task


class TaskRepository(Protocol):
    """What the module needs from a store. Adapters are in _infrastructure."""

    def save(self, task: Task) -> None: ...

    def find_by_id(self, task_id: UUID) -> Task | None: ...

    def list(self) -> list[Task]:
        """Oldest first."""
        ...


type Clock = Callable[[], datetime]
type IdGenerator = Callable[[], UUID]
