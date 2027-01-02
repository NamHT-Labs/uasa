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
| `types`, `constants`, `validators`, `dto`, `mappers` | each other, `common/utils` | React, Next.js, Node.js modules, `services`, the interface |
| `app` | `index.ts` of a feature, `common` | anything deeper in a feature |
| another feature | its `index.ts` | anything deeper |
| `common` | libraries | `features`, `app` |

`eslint.config.mjs` enforces this table. Change both together, with a decision record.

## Tests

| What | Test | Uses |
|---|---|---|
| validators, mappers | every rule and its limits | nothing |
| client components | what the user sees and does | Testing Library, a fake action |
| server actions | what they check and what they pass on | Vitest, a fake service |
| server components, a whole flow | one journey in a browser: headers, accessibility | Playwright and axe, in `e2e/` |

The browser test runs against the production build. It is not part of `check`, so that `check` needs no browser; CI runs it after the build.

```sh
npx playwright install chromium   # once
npm run build && npm run e2e
```

It starts its own server on port 3100; set `E2E_PORT` when that port is taken.

## Not included

Add these before real people or real data use the application.

- **Login and rights.** Everybody who reaches the application sees and changes every task. The server actions mark where the check goes.
- **Rate limits.** Nothing stops a script from sending the forms in a loop.
- **Persistence.** Tasks are kept in memory: a restart loses them, and two instances show different lists.

## Choices you may want to change

- Folders are created when they get a file. Do not add empty ones.
- If the server of the data is your own API in TypeScript, share the DTOs from a package: see the starter `ts-fullstack`.
