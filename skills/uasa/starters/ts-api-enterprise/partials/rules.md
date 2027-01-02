## Rules of the code

- A module is a folder in `src/modules`. Other code imports only its `index.ts`.
- Controllers call services and answer with DTOs built by a mapper. They never touch a repository.
- Entities and validators are pure functions and types. They get the time and new ids as arguments.
- `common` holds what has no business in it. `utils` is not a place for code that belongs to one module.
- Expected failures are `AppError` with a stable `code`. Only the error handler turns them into HTTP.
- Input is parsed with Zod at the edge (`dto`, `config`). Inside, types are trusted and not checked again.
- A controller parses a request with `parseInput`: only that is a 400. Every other surprise is a 500 that is logged and not told.
- Relative imports end in `.ts`. No enums and no constructor shortcuts: Node.js runs the source directly.
