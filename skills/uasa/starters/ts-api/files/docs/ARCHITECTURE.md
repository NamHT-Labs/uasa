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
| `domain` | `shared/app-error.ts` | every other layer, Fastify, Zod, Node.js |
| `application` | `domain` | `infrastructure`, `http`, Fastify |
| `infrastructure` | `application`, `domain` | `http`, Fastify |
| `http` | `application`, `domain` | `infrastructure` |
| another module | its `index.ts` | anything deeper |
| `shared`, `config` | each other | `modules` |

No layer imports its own `index.ts`, which has the adapters, nor `app.ts`, `main.ts` or `config`: what it needs is handed
to it. A new folder in `src` reaches a module through its `index.ts` only. `import()` is not used, since no border rule sees it.

`eslint.config.mjs` enforces this. Change both together, with a decision record.

## A request, step by step

`POST /tasks/:id/complete` → `http/task.routes.ts` parses the id → `TaskService.complete` → the port changes the task in one
step, with `completeTask` as the rule, so that two requests at once cannot both complete it → the route maps the task to a response.
A failure is thrown as `AppError`; `shared/http/error-handler.ts` answers `{ error: { code, message } }`. Anything else that
goes wrong is logged and answered with 500, without its message.

## Where does it go?

| You have | It belongs in |
|---|---|
| "A task can be completed once" | `domain` |
| "Change it by the rule, or say it is not there" | `application` |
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

## Not included

- **Login and rights.** Nobody is asked who they are: everybody who reaches the API may read and change everything. Decide
  this before anyone else can reach it. The check belongs in `http`, before the service is called.
- **A limit on the number of requests.** Put it into `app.ts`, or into the gateway in front.
- **A database.** Tasks are gone after a restart. Skill `/add-adapter`.

## Leave out what you do not need

A module without rules of its own needs no `domain` folder. Add a layer when it gets something to do, not before.
