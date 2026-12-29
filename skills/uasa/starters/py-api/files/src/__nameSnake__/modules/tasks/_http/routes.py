from uuid import UUID

from fastapi import APIRouter

from .._application.ports import Clock, IdGenerator, TaskRepository
from .._application.service import TaskService
from .schemas import CreateTaskRequest, TaskListResponse, TaskResponse


def tasks_router(tasks: TaskRepository, now: Clock, new_id: IdGenerator) -> APIRouter:
    service = TaskService(tasks, now, new_id)
    router = APIRouter(tags=["tasks"])

    @router.get("")
    def list_tasks() -> TaskListResponse:
        return TaskListResponse(items=[TaskResponse.model_validate(task) for task in service.list()])

    @router.post("", status_code=201)
    def create_task(body: CreateTaskRequest) -> TaskResponse:
        return TaskResponse.model_validate(service.create(body.title))

    @router.post("/{task_id}/complete")
    def complete_task(task_id: UUID) -> TaskResponse:
        return TaskResponse.model_validate(service.complete(task_id))

    return router
