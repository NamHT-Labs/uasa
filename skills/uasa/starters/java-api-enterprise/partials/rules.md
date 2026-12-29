## Rules of the code

- A module is a package directly below `{{package}}`. Other modules use only its `service`, `dto` and `entity`.
- Controllers answer with DTOs, never with entities. The mapper translates.
- Entities are records and plain Java: no Spring, Jackson or JPA annotations.
- Services, validators and entities know no HTTP and no database.
- `common` holds what has no business in it. `util` is not a place for code that belongs to one module.
- Constructor injection only. Time comes from the injected `Clock`.
- Expected failures are `AppException` with a stable `code`. Only `ApiExceptionHandler` turns them into HTTP.
- The compiler runs with all warnings as errors.
