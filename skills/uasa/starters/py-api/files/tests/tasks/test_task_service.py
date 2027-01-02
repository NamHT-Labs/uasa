from concurrent.futures import ThreadPoolExecutor
from contextlib import suppress
from datetime import UTC, datetime
from threading import Barrier, BrokenBarrierError
from uuid import UUID, uuid4

from {{nameSnake}}.modules.tasks._application.service import TaskService
from {{nameSnake}}.modules.tasks._domain.task import Task
from {{nameSnake}}.modules.tasks._infrastructure.memory import (
    InMemoryTaskRepository,
)
from {{nameSnake}}.shared.app_error import AppError

NOW = datetime(2026, 1, 2, tzinfo=UTC)


def test_two_calls_at_once_complete_a_task_once() -> None:
    meeting = Barrier(2)

    def now() -> datetime:
        # Each call waits here for the other one, between reading and writing. A store that changes a task
        # in one step never lets the second one get that far: the first gives up waiting and goes on.
        with suppress(BrokenBarrierError):
            meeting.wait(timeout=0.5)
        return NOW

    tasks = InMemoryTaskRepository()
    task = Task(id=UUID(int=1), title="x", created_at=NOW)
    tasks.save(task)
    service = TaskService(tasks, now, uuid4)

    def complete() -> str:
        try:
            service.complete(task.id)
        except AppError as error:
            return error.code
        return "completed"

    with ThreadPoolExecutor(2) as pool:
        calls = [pool.submit(complete) for _ in range(2)]
    assert sorted(call.result() for call in calls) == ["completed", "task_already_completed"]
