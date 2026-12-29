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
| `services` | repository interfaces, `entities`, `validators`, `constants` | implementations, `controllers`, `dto`, `mappers`, Fastify |
| `validators` | `constants`, `common` | the other folders of the module |
| `repositories` | `entities` | `services`, `controllers`, `dto`, Fastify |
| `entities` | `constants`, `common/errors` | the other folders, Fastify, Zod, `node:*` |
| `dto` | Zod, `constants` | `entities`, `services`, `repositories` |
| `mappers` | `entities`, `dto` | `services`, `repositories`, Fastify |
| another module | its `index.ts` | anything deeper |
| `common`, `config` | each other | `modules` |

`eslint.config.mjs` enforces this table. Change both together, with a decision record.

## A request, step by step

`POST /tasks` → `createTaskDto` checks the shape → the controller calls `TaskService.create` → `validTitle` checks the title
→ the repository saves the `Task` → the mapper makes the response.

## Choices you may want to change

- Folders are created when they get a file. Do not add empty ones.
- Files are named by what they are: `task.service.ts`, `create-task.dto.ts`.
