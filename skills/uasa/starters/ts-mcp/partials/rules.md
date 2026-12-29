## Rules of the code

- A module is a folder in `src/modules`. Other code imports only its `index.ts`.
- The user comes from the token and is handed to each use case. A tool never takes a user, owner, tenant or role as an argument.
- Every tool names its scope with `scopeChallenge`, and says in `annotations` whether it only reads or cannot be undone.
- Rules of the business live in `domain` as pure functions. They get the time and new ids as arguments.
- Expected failures are `AppError` with a stable `code` and a hint what to do. Only `shared/tool-result.ts` turns them into answers.
- For each new tool, extend `test/security.test.ts`: what can a model do with it that obeys everything it reads?
- Relative imports end in `.ts`. No enums and no constructor shortcuts: Node.js runs the source directly.
