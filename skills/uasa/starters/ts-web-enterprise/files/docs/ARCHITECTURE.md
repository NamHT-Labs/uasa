# Architecture: {{pattern}}

```text
src/
  app/                      routes, layouts, loading and error states
  common/                   what belongs to no feature
    components/ui/  constants/  utils/
  features/<name>/
    index.ts                the only file pages and other features import
    <name>-board.tsx        server component: loads, maps, arranges
    components/             what is on the screen
    hooks/                  state and behaviour of components
    actions/                server actions
    services/               reads and writes on the server
    dto/                    what the source of the data sends
    mappers/                DTO to the types of the screen
    validators/             what counts as valid input
    types/                  what the screen works with
    constants/              limits and fixed words
test/<name>/
```

## Who may import whom

| Folder | May import | Must not import |
|---|---|---|
| `components`, `hooks` | each other, `types`, `constants`, `common` | `services`, `actions`, `dto` |
| `actions` | `services`, `validators`, `types` | components |
| `services` | `dto` | React, `components`, `hooks`, `actions` |
| `types`, `constants`, `validators`, `dto`, `mappers` | each other, `common/utils` | React, Next.js, `services`, the interface |
| `app` | `index.ts` of a feature, `common` | anything deeper in a feature |
| another feature | its `index.ts` | anything deeper |
| `common` | libraries | `features`, `app` |

`eslint.config.mjs` enforces this table. Change both together, with a decision record.

## Choices you may want to change

- Folders are created when they get a file. Do not add empty ones.
- If the server of the data is your own API in TypeScript, share the DTOs from a package: see the starter `ts-fullstack`.
