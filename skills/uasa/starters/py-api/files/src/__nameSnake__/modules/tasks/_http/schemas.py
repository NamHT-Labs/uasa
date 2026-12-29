from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class CreateTaskRequest(BaseModel):
    title: str


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    created_at: datetime
    completed_at: datetime | None


class TaskListResponse(BaseModel):
    items: list[TaskResponse]
