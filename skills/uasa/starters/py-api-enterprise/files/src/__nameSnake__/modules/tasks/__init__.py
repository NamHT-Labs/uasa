"""The public face of the module. Other code imports from here only."""

from collections.abc import Callable
from datetime import datetime
from uuid import UUID

from fastapi import APIRouter

from .controllers.task_controller import task_router
from .repositories.memory import InMemoryTaskRepository
from .repositories.task_repository import TaskRepository
from .services.task_service import TaskService


def tasks_router(tasks: TaskRepository, now: Callable[[], datetime], new_id: Callable[[], UUID]) -> APIRouter:
    return task_router(TaskService(tasks, now, new_id))


__all__ = ["InMemoryTaskRepository", "TaskRepository", "TaskService", "tasks_router"]
