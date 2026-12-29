from ..dto.task_dto import TaskListResponse, TaskResponse
from ..entities.task import Task


def to_response(task: Task) -> TaskResponse:
    return TaskResponse(
        id=task.id, title=task.title, created_at=task.created_at, completed_at=task.completed_at
    )


def to_list_response(tasks: list[Task]) -> TaskListResponse:
    return TaskListResponse(items=[to_response(task) for task in tasks])
