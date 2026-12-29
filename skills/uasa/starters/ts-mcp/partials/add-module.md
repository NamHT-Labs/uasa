   1. `src/modules/<name>/domain`: types and pure rules. Test in `test/<name>`, without any setup.
   2. `application/ports.ts`: what the module needs from outside; every search names the owner. `application/<thing>-service.ts`: one method per use case, the user first.
   3. `infrastructure`: the adapters behind the ports.
   4. `mcp`: Zod schemas and tools. A tool calls one service method. Few tools, each for one thing a person would ask for.
   5. `index.ts`: the public face of the module. Register its tools in `src/app.ts`, test them with `connect` from `test/support/client.ts`, and extend `test/security.test.ts`.
