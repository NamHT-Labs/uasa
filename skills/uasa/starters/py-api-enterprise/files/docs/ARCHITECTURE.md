# Architecture: {{pattern}}

The code is cut by feature first. Inside a feature, the folders are those of a classic enterprise project, and imports go
one way. import-linter and one test check it.

```text
src/{{nameSnake}}/
  main.py                  assembles the application and chooses repositories
  config.py                environment variables
  common/                  what belongs to no feature
    constants.py  exceptions.py  error_handlers.py (also the size limit of a request)  utils/
  modules/<name>/
    __init__.py            what other code may import
    controllers/           routers; one service call per route
    dto/                   Pydantic models of requests and responses
    validators/            rules about input that the business sets
    services/              use cases
    repositories/          the interface to the store, and its implementations
    entities/              dataclasses with their rules
    mappers/               entity to DTO and back
    constants.py           limits and error codes
tests/
```

## Who may import whom

| Folder | May import | Must not import |
|---|---|---|
| `controllers` | `services`, `dto`, `mappers` | `repositories` |
| `services` | repository interfaces, `entities`, `validators`, `constants` | implementations, `dto`, `mappers`, any framework |
| `validators`, `repositories` | `entities`, `constants`, `common` | services and above, any framework |
| `entities` | `constants`, `common/exceptions` | the other folders, any framework |
| `mappers` | `entities`, `dto` | `services` |
| `dto` | Pydantic, `constants` | `entities`, `services`, `repositories` |
| another module | its package | anything deeper |
| `common` | libraries | `modules` |

`pyproject.toml` and `tests/test_architecture.py` enforce this. Change them together with this table.
A new repository interface is listed in `pyproject.toml`; until then services may not import it.

A service changes a stored task with `update`, which reads and saves as one step. Reading first and saving
later would let two requests complete one task. A database needs a transaction with a row lock, or a version
column.

## Choices you may want to change

- Folders are created when they get a file. Do not add empty ones. A folder with another name than above is not checked.
- A database model of an ORM goes next to the repository that uses it and is mapped to the entity.
