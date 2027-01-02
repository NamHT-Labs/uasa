# Architecture: {{pattern}}

```text
packages/contracts/      what goes over the wire: one Zod schema per request and response
apps/api/                Fastify: feature modules with ports and adapters
apps/web/                Next.js: feature folders, data loaded on the server
scripts/                 dev.mjs starts all of it; check-apps.mjs keeps the apps apart
```

```text
browser ──form, page──▶ apps/web (server) ──HTTP, JSON──▶ apps/api ──port──▶ store
                              │                              │
                              └────── packages/contracts ────┘
```

Each app has its own guide with its layers, rules and tests:
[apps/api/docs/ARCHITECTURE.md](../apps/api/docs/ARCHITECTURE.md) and [apps/web/docs/ARCHITECTURE.md](../apps/web/docs/ARCHITECTURE.md).
This page covers what lies between them.

## Who may import whom

| Package | May import | Must not import |
|---|---|---|
| `packages/contracts` | `zod` | everything else |
| `apps/api` | contracts, in `http` only | `apps/web` |
| `apps/web` | contracts, in `data` only | `apps/api` |

Inside the apps, `domain` never sees the contracts: a rule must not change because a field was renamed on the wire.
Each `eslint.config.mjs` enforces its part, and `scripts/check-apps.mjs` the border between the apps. Change a table and its rules together, with a decision record.

## Why the contract is a package of its own

The API parses what comes in with it and types what it answers with it, and the web app parses what comes back. When the two
disagree, one of them fails to compile or a test fails, instead of a page that shows `undefined`. A phone app or a partner can use the same package later.

`contracts` is compiled to `dist`. `npm install`, `npm run dev` and `npm run check` do that for you; after a change by hand run `npm run build:contracts`.

## Not included

- **Login and rights.** Nobody is asked who they are, neither by a server action of the web app nor by the API: everybody who
  reaches one may read and change everything. The API decides, in `http`, before the service is called; the web app has to
  say who is asking.
- **A limit on the number of requests.** Put it into the API's `app.ts`, or into the gateway in front.
- **A database.** Tasks are gone after a restart of the API. Skill `/add-adapter`.

## The whole way through

`npm run build && npm run e2e` drives one journey in a browser through the web app and the API (once before:
`npx playwright install chromium`). It starts both on ports 3100 and 4100; set `E2E_PORT` and `E2E_API_PORT` when they are
taken. It is not part of `check`, so that `check` needs no browser; CI runs it after the build.

## Where does it go?

| You have | It belongs in |
|---|---|
| A new field in an answer | the contract first, then the mapping in `http`, then `data` of the web feature |
| A rule | `domain` of the API module. The web app may repeat it for a quick message, but the API decides |
| Text, layout, a loading state | the web feature |
| A secret or a key | the environment of the app that uses it, never `NEXT_PUBLIC_*` |
| A type that both apps need but that is not sent | nowhere shared: it is two types that look alike today |
