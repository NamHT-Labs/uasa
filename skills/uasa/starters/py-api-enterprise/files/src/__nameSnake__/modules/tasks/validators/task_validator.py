from {{nameSnake}}.common.exceptions import AppError
from {{nameSnake}}.common.utils.text import stripped

from ..constants import MAX_TITLE_LENGTH, TITLE_INVALID


def valid_title(value: str) -> str:
    """The title as it is stored, or a failure. The shape of a request is checked by its DTO."""
    title = stripped(value)
    if not 1 <= len(title) <= MAX_TITLE_LENGTH:
        raise AppError("invalid", TITLE_INVALID, f"A title has 1 to {MAX_TITLE_LENGTH} characters.")
    return title
