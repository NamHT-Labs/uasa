from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Config(BaseSettings):
    """Environment variables. A wrong value stops the start and names the variable."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    log_level: Literal["critical", "error", "warning", "info", "debug"] = "info"
