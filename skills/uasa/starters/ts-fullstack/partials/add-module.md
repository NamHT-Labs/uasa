   1. `packages/contracts/src/<name>.ts`: request and response schemas, exported from `src/index.ts`. Run `npm run build:contracts`.
   2. `apps/api/src/modules/<name>`: `domain`, `application`, `infrastructure`, `http`, `index.ts`, as in `tasks`. Register it in `apps/api/src/app.ts`; test the endpoints against the contract.
   3. `apps/web/src/features/<name>/data`: an API source that parses every answer with the contract, tested with a fake `fetch`.
   4. The rest of the feature: `domain`, `actions.ts`, `components`, a board and `index.ts`. Add the route in `apps/web/src/app`.
   5. Start both with `npm run dev` and use the new screen once.
