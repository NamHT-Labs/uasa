## Rules of the code

- A module is a package in `src/{{nameSnake}}/modules`. Its layers start with an underscore: they are private, and other code imports only what `__init__.py` exports.
- Rules of the business live in `_domain` as frozen dataclasses and plain functions. They get the time and new ids as arguments.
- Expected failures are `AppError` with a stable `code`. Only `shared/http_errors.py` turns them into HTTP.
- Pydantic models stay at the edge (`_http`, `config.py`). They never travel into `_application` or `_domain`.
- Everything is typed; `mypy --strict` passes without `# type: ignore`.
