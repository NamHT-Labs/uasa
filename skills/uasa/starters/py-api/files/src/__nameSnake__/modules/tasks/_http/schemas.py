from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class CreateTaskRequest(BaseModel):
    # Give every text of a request a max_length. Without a constraint Pydantic lets a lone surrogate
    # ("\ud800") through, and no answer can be encoded with it. The business limit is in the domain.
    title: str = Field(max_length=10_000)


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    created_at: datetime
    completed_at: datetime | None


class TaskListResponse(BaseModel):
    items: list[TaskResponse]
