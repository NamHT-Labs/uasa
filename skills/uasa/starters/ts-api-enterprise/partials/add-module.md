   1. `src/modules/<name>/entities` and `constants`: types with their rules, limits and error codes. Test in `test/<name>`.
   2. `repositories`: the interface the module needs, and an in-memory implementation.
   3. `validators` and `services`: one method per use case; input rules in the validator.
   4. `dto` and `mappers`: the shape on the wire with Zod, and the translation from the entity.
   5. `controllers`: one service call per endpoint.
   6. `index.ts`: the public face of the module. Register it in `src/app.ts` and test the endpoints with `app.inject`. Create only the folders that get a file.
