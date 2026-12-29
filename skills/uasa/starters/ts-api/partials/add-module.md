   1. `src/modules/<name>/domain`: types and pure rules. Test in `test/<name>`, without any setup.
   2. `application/ports.ts`: what the module needs from outside. `application/<thing>-service.ts`: one method per use case, tested with the in-memory adapter.
   3. `infrastructure`: the adapters behind the ports.
   4. `http`: Zod schemas and routes. A route parses, calls one service method, and maps the result.
   5. `index.ts`: the public face of the module. Register it in `src/app.ts` and test the endpoints with `app.inject`.
