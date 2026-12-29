# Architecture: {{pattern}}

The code is cut by feature first and by layer second. Each module owns one capability of the business, and inside it all
imports point inwards, towards the rules. That is why a rule can be tested without a server, and a database replaced without touching a rule.

```text
src/{{nameSnake}}/
  main.py                create_app(): assembles modules and chooses adapters
  config.py              environment variables, checked at the start
  shared/                AppError and its translation to HTTP; knows no module
  modules/<name>/
    __init__.py          the only thing other code may import
    _domain/             frozen dataclasses and pure rules
    _application/        use cases, and the ports they need
    _infrastructure/     adapters behind the ports: database, API clients
    _http/               Pydantic schemas and routes
tests/<name>/            tests of that module
```

The underscore is Python's own sign for "private". Here a tool checks it.

## Who may import whom

| Layer | May import | Must not import |
|---|---|---|
| `_domain` | `shared.app_error` | every other layer, FastAPI, Pydantic |
| `_application` | `_domain` | `_infrastructure`, `_http`, FastAPI, Pydantic |
| `_infrastructure` | `_application`, `_domain` | `_http` |
| `_http` | `_application`, `_domain` | `_infrastructure` |
| another module | its `__init__` | anything with an underscore |
| `shared`, `config` | each other | `modules` |

The contracts in `pyproject.toml` enforce this table, also for indirect imports. Change both together, with a decision record.

## A request, step by step

`POST /tasks/{id}/complete` → `_http/routes.py` → `TaskService.complete` loads the task through the port
→ `complete_task` applies the rule → the port saves → the route maps the task to a response.
A failure is raised as `AppError`; `shared/http_errors.py` answers `{"error": {"code", "message"}}`.

## Where does it go?

| You have | It belongs in |
|---|---|
| "A task can be completed once" | `_domain` |
| "Load, apply the rule, save" | `_application` |
| SQL, an HTTP client, a model file | `_infrastructure`, behind a port |
| The shape of a request or response | `_http/schemas.py` |
| A new environment variable | `config.py` and `.env.example` |
| Something two modules need | the module that owns it, exported from its `__init__`; `shared` only if it knows no business |

## Tests

| Layer | Test | Uses |
|---|---|---|
| `_domain` | every rule and its limits | nothing |
| `_application` | order of steps, missing data | in-memory adapters |
| `_http` | status, error code, response shape | `TestClient` |

Tests may import private layers; other modules may not.

## Leave out what you do not need

A module without rules of its own needs no `_domain`. Remove the layer from that module and mark it optional in the contract: `(_domain)`.
