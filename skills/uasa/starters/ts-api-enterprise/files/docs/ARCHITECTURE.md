# Architecture: {{pattern}}

The code is cut by feature first. Inside a feature, the folders are those of a classic enterprise project, and imports go
one way. ESLint checks it.

```text
src/
  main.ts                  start and clean stop
  app.ts                   assembles modules and chooses repositories
  config/                  environment variables, checked at the start
  common/                  what belongs to no feature
    constants/  errors/  utils/
  modules/<name>/
    index.ts               the only file other code may import
    controllers/           routes; one service call each
    dto/                   Zod schemas of requests and responses
    validators/            rules about input that the business sets
    services/              use cases
    repositories/          the interface to the store, and its implementations
    entities/              types with their rules
    mappers/               entity to DTO and back
    constants/             limits and error codes
test/<name>/               tests of that module
```

## Who may import whom

| Folder | May import | Must not import |
|---|---|---|
| `controllers` | `services`, `dto`, `mappers` | `repositories` |
| `services` | repository interfaces (`import type`), `entities`, `validators`, `constants` | implementations, `controllers`, `dto`, `mappers`, Fastify |
| `validators` | `constants`, `common` | the other folders of the module, Node.js |
| `repositories` | `entities` | `services`, `controllers`, `dto`, Fastify |
| `entities` | `constants`, `common/errors` | the other folders, Fastify, Zod, Node.js |
| `dto` | Zod, `constants` | `entities`, `services`, `repositories` |
| `mappers` | `entities`, `dto` | `services`, `repositories`, Fastify |
| another module | its `index.ts` | anything deeper |
| `common`, `config` | each other | `modules` |

No folder of a module imports its own `index.ts`, which has the repositories, nor `app.ts`, `main.ts` or `config`: what it
needs is handed to it. A new folder in `src` reaches a module through its `index.ts` only. `import()` is not used, since no
border rule sees it.

`eslint.config.mjs` enforces this. Change both together, with a decision record.

## A request, step by step

`POST /tasks` → `createTaskDto` checks the shape → the controller calls `TaskService.create` → `validTitle` checks the title
→ the repository saves the `Task` → the mapper makes the response.

A change of an existing task goes through `update`, in one step in the repository, so that two requests at once cannot both
complete it. What is not an `AppError` or a malformed request is logged and answered with 500, without its message.

## Not included

- **Login and rights.** Nobody is asked who they are: everybody who reaches the API may read and change everything. Decide
  this before anyone else can reach it. The check belongs in `controllers`, before the service is called.
- **A limit on the number of requests.** Put it into `app.ts`, or into the gateway in front.
- **A database.** Tasks are gone after a restart. Skill `/add-adapter`.

## Choices you may want to change

- Folders are created when they get a file. Do not add empty ones.
- Files are named by what they are: `task.service.ts`, `create-task.dto.ts`.
