from uuid import UUID

from fastapi import APIRouter

from ..dto.task_dto import CreateTaskRequest, TaskListResponse, TaskResponse
from ..mappers.task_mapper import to_list_response, to_response
from ..services.task_service import TaskService


def task_router(service: TaskService) -> APIRouter:
    router = APIRouter(tags=["tasks"])

    @router.get("")
    def list_tasks() -> TaskListResponse:
        return to_list_response(service.list())

    @router.post("", status_code=201)
    def create_task(body: CreateTaskRequest) -> TaskResponse:
        return to_response(service.create(body.title))

    @router.post("/{task_id}/complete")
    def complete_task(task_id: UUID) -> TaskResponse:
        return to_response(service.complete(task_id))

    return router
