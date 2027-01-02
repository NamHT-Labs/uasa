# Architecture: {{pattern}}

Go works best with few, meaningful packages. A feature is one package with its types, rules and use cases together.
What touches the outside world lives in a package below it and depends on the feature, never the other way round.
That is why a rule can be tested without a server, and a database replaced without touching a rule.

```text
cmd/server/              start and clean stop
internal/
  app/                   puts everything together and chooses adapters
  config/                environment variables, checked at the start
  platform/              apperr, httpx: tools that know no feature
  arch/                  the test that enforces the rules below
  <feature>/             types, rules, Service, and the interfaces it needs
    memory/              an adapter behind such an interface
    httpapi/             routes, request and response types
```

## Who may import whom

| Package | May import | Must not import |
|---|---|---|
| `<feature>` | the standard library, `platform/apperr`, the top package of another feature | `net/http`, `database/*`, its own adapters, anything else |
| `<feature>/<adapter>` | its feature, `platform` | another adapter |
| a feature | the top package of another | anything below it |
| `platform`, `config` | the standard library | features |
| `app` | everything | |

`internal/arch` enforces this table. Change both together, with a decision record. The compiler already forbids import cycles.

## A request, step by step

`POST /tasks/{id}/complete` → `httpapi` → `Service.Complete` → `Store.Update` loads the task and calls `Task.Complete`,
which applies the rule → the store saves in the same step → `httpapi` maps the task to a response.
A handler returns an error; `httpx.Handle` answers `{"error": {"code", "message"}}`, and does the same for a panic.

## Where does it go?

| You have | It belongs in |
|---|---|
| "A task can be completed once" | a method of the type, in the feature |
| "Load, apply the rule, save" | `service.go` |
| SQL, an HTTP client | a package below the feature, behind an interface of the feature |
| The shape of a request or response | `httpapi` |
| A new setting | `config` and `.env.example` |
| Something two features need | the feature that owns it; `platform` only if it knows no business |

## Tests

| What | Where | Uses |
|---|---|---|
| rules | next to the type, as a table | nothing |
| use cases, many callers at once | next to the adapter | the memory store |
| status, error code, body | `internal/app` | `httptest` |

## Leave out what you do not need

A feature without storage needs no adapter package. Split a feature when its package has two subjects, not when it has many files.
