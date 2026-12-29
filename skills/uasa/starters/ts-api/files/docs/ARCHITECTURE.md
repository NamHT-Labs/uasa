# Architecture: {{pattern}}

The code is cut by feature first and by layer second. Each module owns one capability of the business, and inside it all
imports point inwards, towards the rules. That is why a rule can be tested without a server, and a database replaced without touching a rule.

```text
src/
  main.ts                start and clean stop
  app.ts                 assembles modules and chooses adapters
  config/                environment variables, checked at the start
  shared/                AppError and its translation to HTTP; knows no module
  modules/<name>/
    index.ts             the only file other code may import
    domain/              types and pure rules
    application/         use cases, and the ports they need
    infrastructure/      adapters behind the ports: database, API clients
    http/                schemas and routes
test/<name>/             tests of that module
```

## Who may import whom

| Layer | May import | Must not import |
|---|---|---|
| `domain` | `shared/app-error.ts` | every other layer, Fastify, Zod, `node:*` |
| `application` | `domain` | `infrastructure`, `http`, Fastify |
| `infrastructure` | `application`, `domain` | `http`, Fastify |
| `http` | `application`, `domain` | `infrastructure` |
| another module | its `index.ts` | anything deeper |
| `shared`, `config` | each other | `modules` |

`eslint.config.mjs` enforces this table. Change both together, with a decision record.

## A request, step by step

`POST /tasks/:id/complete` → `http/task.routes.ts` parses the id → `TaskService.complete` loads the task through the port
→ `completeTask` applies the rule → the port saves → the route maps the task to a response.
A failure is thrown as `AppError`; `shared/http/error-handler.ts` answers `{ error: { code, message } }`.

## Where does it go?

| You have | It belongs in |
|---|---|
| "A task can be completed once" | `domain` |
| "Load, apply the rule, save" | `application` |
| SQL, an HTTP client, a file | `infrastructure`, behind a port |
| The shape of a request or response | `http/*.schemas.ts` |
| A new environment variable | `config/config.ts` and `.env.example` |
| Something two modules need | the module that owns it, exported from its `index.ts`; `shared` only if it knows no business |

## Tests

| Layer | Test | Uses |
|---|---|---|
| `domain` | every rule and its limits | nothing |
| `application` | order of steps, missing data | in-memory adapters |
| `http` | status, error code, response shape | `app.inject` |

## Leave out what you do not need

A module without rules of its own needs no `domain` folder. Add a layer when it gets something to do, not before.
