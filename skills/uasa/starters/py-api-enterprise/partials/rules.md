## Rules of the code

- A module is a package in `src/{{nameSnake}}/modules`. Other code imports only what its `__init__.py` exports.
- Controllers call services and answer with DTOs built by a mapper. They never touch a repository.
- Entities are frozen dataclasses. Rules get the time and new ids as arguments.
- Pydantic models stay in `dto` and `config.py`. They never travel into services or entities.
- `common` holds what has no business in it. `utils` is not a place for code that belongs to one module.
- Expected failures are `AppError` with a stable `code`. Only `common/error_handlers.py` turns them into HTTP.
- Everything is typed; `mypy --strict` passes without `# type: ignore`.
