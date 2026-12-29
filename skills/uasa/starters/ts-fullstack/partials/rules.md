## Rules of the code

- **Contract first.** `packages/contracts` describes every request and response once, with Zod. The API checks input with it, the web app checks answers with it. Never write such a type a second time.
- The web app talks to the API only from `data/` folders, on the server. The browser never calls the API directly.
- `apps/api` and `apps/web` never import each other.
- API: a module exports only `index.ts`; rules live in `domain`; expected failures are `AppError`. See [apps/api/docs/ARCHITECTURE.md](apps/api/docs/ARCHITECTURE.md).
- Web: a feature exports only `index.ts`; server components by default; changes go through server actions. See [apps/web/docs/ARCHITECTURE.md](apps/web/docs/ARCHITECTURE.md).
- A contract that is in use changes by adding optional fields. Removing or renaming one is a decision for the owner of the project.
