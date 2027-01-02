## Rules of the code

- A module is a folder in `src/modules`. Other code imports only its `index.ts`.
- Rules of the business live in `domain` as pure functions. They get the time and new ids as arguments.
- Expected failures are `AppError` with a stable `code`. Only the error handler turns them into HTTP.
- Input is parsed with Zod at the edge (`http`, `config`). Inside, types are trusted and not checked again.
- A route parses a request with `parseInput`: only that is a 400. Every other surprise is a 500 that is logged and not told.
- Relative imports end in `.ts`. No enums and no constructor shortcuts: Node.js runs the source directly.
