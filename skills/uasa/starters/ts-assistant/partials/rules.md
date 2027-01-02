## Rules of the code

- What a model returns is text from a stranger. Nothing leaves `application` before `domain/answer.ts` has checked it.
- What a person may not read is never searched for them: rights belong into the library, not into the prompt.
- Only `infrastructure` talks to a model. Tests use a fake one: `npm run check` costs nothing and needs no key.
- A change of prompt, model, search or documents: run `npm run eval` before and after, and write both results down. With a model this costs money, so ask first.
- Every complaint becomes a case in `evals/cases.ts`. Never weaken a case to make a model pass.
- Logs name the person, the outcome and the tokens, never the question or the answer.
- Expected failures are `AppError` with a stable `code`. Only the error handler turns them into HTTP.
- A route parses a request with `parseInput`: only that is a 400. Every other surprise is a 500 that is logged and not told.
- Relative imports end in `.ts`. No enums and no constructor shortcuts: Node.js runs the source directly.
