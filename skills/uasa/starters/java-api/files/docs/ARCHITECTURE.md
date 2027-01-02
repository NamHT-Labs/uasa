# Architecture: {{pattern}}

The code is cut by feature first and by layer second. Each module owns one capability of the business, and inside it all
dependencies point inwards, towards the rules. That is why a rule can be tested without Spring, and a database replaced without touching a rule.

```text
{{package}}
  Application            start; beans that belong to no module, such as the Clock
  shared                 AppException; shared.web translates it to HTTP. Knows no module
  <module>               the only package other modules may use
    domain               records and pure rules
    application          use cases (@Service), and the ports they need
    infrastructure       adapters behind the ports: database, API clients
    web                  controllers with their request and response records
```

## Who may use whom

| Layer | May use | Must not use |
|---|---|---|
| `domain` | the JDK, `shared` | every other layer, Spring, Jackson, JPA |
| `application` | `domain`, `@Service`, `@Transactional` | `infrastructure`, `web`, the rest of Spring, Jackson, HTTP and database types |
| `infrastructure` | `application`, `domain`, Spring Data, clients | `web` |
| `web` | `application`, `domain`, Spring MVC | `infrastructure` |
| another module | the types in its top package | any package below it |
| `shared` | libraries | the modules |

`ArchitectureTest` enforces this table on the compiled classes. Change both together, with a decision record.

## A request, step by step

`POST /tasks/{id}/complete` → `TaskController` → `TaskService.complete` asks the port to update the task
→ `Task.complete` applies the rule inside that one atomic step → the controller maps the task to a response.
A failure is thrown as `AppException`; `ApiExceptionHandler` answers `{ "error": { "code", "message", "details" } }`.

## Where does it go?

| You have | It belongs in |
|---|---|
| "A task can be completed once" | `domain` |
| "Load, apply the rule, save", a transaction | `application` |
| A JPA entity, SQL, an HTTP client | `infrastructure`, behind a port. The entity is mapped to the domain record |
| The shape of a request or response | `web`, as a record inside the controller |
| A new setting | a `@ConfigurationProperties` record in the module that uses it, and `.env.example` |
| Something two modules need | an interface in the top package of the module that owns it; `shared` only if it knows no business |

## Tests

| Layer | Test | Uses |
|---|---|---|
| `domain` | every rule and its limits | plain JUnit |
| `application` | order of steps, missing data | in-memory adapters, a fixed `Clock` |
| `web` | status, error code, response shape | `MockMvcTester` |

## Leave out what you do not need

A module that only stores and shows data may be a controller, a service and a Spring Data repository in `infrastructure`.
Give it a `domain` when the first rule appears.
