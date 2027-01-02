import logging
from datetime import UTC, datetime
from uuid import uuid4

from fastapi import FastAPI

from {{nameSnake}}.config import Config
from {{nameSnake}}.modules.tasks import InMemoryTaskRepository, tasks_router
from {{nameSnake}}.shared.http_errors import (
    MAX_BODY_BYTES,
    BodyLimit,
    add_error_handlers,
)


def create_app(config: Config | None = None) -> FastAPI:
    """Assembles the application. This is the only place that chooses adapters."""
    config = config or Config()
    logging.basicConfig(level=config.log_level.upper())

    app = FastAPI(title="{{nameTitle}}")
    add_error_handlers(app)
    app.add_middleware(BodyLimit, max_bytes=MAX_BODY_BYTES)

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(
        tasks_router(tasks=InMemoryTaskRepository(), now=lambda: datetime.now(UTC), new_id=uuid4),
        prefix="/tasks",
    )
    return app
