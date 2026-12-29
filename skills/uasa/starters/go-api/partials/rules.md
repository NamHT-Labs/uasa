## Rules of the code

- A feature is a package in `internal`. Its top package holds types, rules, use cases and the interfaces it needs; adapters are packages below it.
- Interfaces are small and belong to the code that uses them.
- `context.Context` is the first argument of everything that may wait. No goroutine without a way to end it.
- Expected failures are `*apperr.Error` with a stable `Code`; wrap others with `fmt.Errorf("...: %w", err)`. Only `httpx` turns errors into HTTP.
- No global variables, no `init`. `internal/app` puts everything together.
- The standard library first. A new dependency needs a reason.
