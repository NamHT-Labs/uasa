from typing import Literal

type ErrorKind = Literal["invalid", "forbidden", "not_found", "conflict"]


class AppError(Exception):
    """A failure the caller can expect. `code` is part of the API and stays stable."""

    def __init__(self, kind: ErrorKind, code: str, message: str) -> None:
        super().__init__(message)
        self.kind = kind
        self.code = code
        self.message = message
