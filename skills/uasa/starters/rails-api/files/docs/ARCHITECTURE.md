# Architecture: {{pattern}}

Rails already answers most questions of structure, so this project adds only what Rails leaves open: where an operation
with several steps lives, what the API shows, and how it fails. Hiding Active Record behind repositories would cost more than it gives here.

```text
app/
  controllers/     read the request, call one thing, render
  models/          records: validations, associations, scopes, rules about the record itself
  services/        operations with more than one step: Tasks::Complete.call(id)
  serializers/     the exact shape of a response
  queries/         reads that are too big for a scope (create the folder when needed)
  clients/         outside systems, each behind one small class (create when needed)
  jobs/ mailers/   as in Rails; a job calls one service
  errors/          AppError
test/architecture_test.rb   checks the rules below
```

## Who may use whom

| Folder | May use | Must not |
|---|---|---|
| `controllers` | models, queries, serializers, services | build queries or open transactions |
| `services` | models, queries, clients, jobs, mailers | know `params` or `render` |
| `jobs` | services, models, queries | |
| `queries`, `mailers` | models | |
| `serializers` | models | query or write |
| `models`, `clients` | only themselves | start jobs, send mail, call services |

`errors` may be used everywhere. Only `clients` talks to an outside system (`Net::HTTP`, Faraday and the like).
A folder of `app` that is not in this table fails the test until it gets a rule.

The test reads the code, not its behaviour: it does not see `send` or a constant built from a string. It knows queries
and writes by the name of the method, so `find`, `select` and `count`, which `Array` has too, pass in a controller.

## A request, step by step

`POST /tasks/:id/complete` → `TasksController#complete` → `Tasks::Complete` locks the row → `Task#complete!` applies the rule and saves
→ `TaskSerializer` shapes the answer. A failure is raised; `ApplicationController` answers `{ "error": { "code", "message", "details" } }`.
In production, `config/initializers/api.rb` answers an unknown address or an unexpected exception in the same shape.

## Where does it go?

| You have | It belongs in |
|---|---|
| "A title has at most 200 characters" | the model, and the column |
| "A task can be completed once" | a method of the model |
| "Complete the task, tell the team, start the invoice" | a service |
| A list with filters | a scope; a query object when it grows |
| An API of another company | `clients`, called by a service, with a timeout |
| A field that must not be public | leave it out of the serializer |

## Tests

| What | Where | Uses |
|---|---|---|
| rules and validations | `test/models` | the test database |
| services with several outcomes | `test/services` | the test database, a fake client |
| status, body, error codes | `test/integration` | full requests |

## When this stops being enough

If services start to call services, or rules need data from many tables, group the code by area (`app/services/billing`, `Billing::`)
and let areas talk through one entry point each. Record that decision.
