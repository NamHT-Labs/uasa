## Rules of the code

- A module is a package directly below `{{package}}`. Other modules use only the types in its top package, never `domain`, `application`, `infrastructure` or `web`.
- Rules of the business live in `domain` as records and plain Java. No Spring, no Jackson, no JPA annotations there.
- `application` may use `@Service` and `@Transactional`, nothing else of Spring, and no Jackson.
- Constructor injection only. Time comes from the injected `Clock`.
- Expected failures are `AppException` with a stable `code`. Only `ApiExceptionHandler` turns them into HTTP.
- The compiler runs with all warnings as errors.
