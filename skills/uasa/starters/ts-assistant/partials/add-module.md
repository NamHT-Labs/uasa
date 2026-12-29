   1. `src/modules/<name>/domain`: types and pure rules, above all: when is a reply of the model good enough to be shown or used? Test in `test/<name>`, without any setup.
   2. `application/ports.ts`: what the module needs from outside. `application/<thing>-service.ts`: limits first, then the search, then the model, then the check.
   3. `infrastructure`: the adapters behind the ports. `prompts`: the text for the model, with a version.
   4. `http`: Zod schemas and routes. A route finds out who asks, calls one service method, and maps the result.
   5. `index.ts`: the public face of the module. Register it in `src/app.ts`.
   6. Cases in `evals`: ordinary ones, "I do not know", and attacks. Test with a fake model that obeys everything it reads.
