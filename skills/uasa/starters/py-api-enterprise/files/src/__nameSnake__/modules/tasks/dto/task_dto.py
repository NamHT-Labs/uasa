from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class CreateTaskRequest(BaseModel):
    title: str


class TaskResponse(BaseModel):
    id: UUID
    title: str
    created_at: datetime
    completed_at: datetime | None


class TaskListResponse(BaseModel):
    items: list[TaskResponse]
