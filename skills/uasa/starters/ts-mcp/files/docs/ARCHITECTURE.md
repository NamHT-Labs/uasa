# Architecture: {{pattern}}

An MCP server gives tools to a model that you do not control, in a client that you did not write. The model reads texts
from strangers and can be talked into any call. So nothing here relies on its good behaviour: **who is asking comes from
the token, what they may do is checked here, and a call that is not allowed fails, however the model came to make it.**

The code is cut by feature first and by layer second. Inside a module all imports point inwards, towards the rules.

```text
src/
  main.ts                start and clean stop
  serve.ts               the port: only requests for our own host name pass, and /health for the platform
  app.ts                 checks the token, builds a server for this person, chooses adapters
  config/                environment variables, checked at the start
  shared/                tokens, AppError and its translation for a model; knows no module
  modules/<name>/
    index.ts             the only file other code may import
    domain/              types and pure rules
    application/         use cases, and the ports they need
    infrastructure/      adapters behind the ports: database, API clients
    mcp/                 schemas and tools
scripts/dev.ts           the server with a key and a token for your own machine
test/                    tests; support/client.ts is a real MCP client without a port
```

## Who may import whom

| Layer | May import | Must not import |
|---|---|---|
| `domain` | `shared/app-error.ts` | every other layer, the MCP SDK, Zod, Node.js |
| `application` | `domain` | `infrastructure`, `mcp`, the MCP SDK |
| `infrastructure` | `application`, `domain` | `mcp`, the MCP SDK |
| `mcp` | `application`, `domain` | `infrastructure` |
| another module | its `index.ts` | anything deeper |
| `shared`, `config` | each other | `modules` |

No layer imports its own `index.ts`, nor `app.ts`, `serve.ts`, `main.ts` or `config`. A new folder in `src` reaches a module
through its `index.ts` only, and `import()` is not used, since no border rule sees it.

`eslint.config.mjs` enforces this table, and two rules about tools: each names the scope it needs, and none takes the
user, the owner or a role as an argument. Change table and rules together, with a decision record.

## A call, step by step

`serve.ts` compares the host name (not for `/health`, which a platform calls by an address) → `app.ts` checks the token: signature, issuer, age, and that it was issued for *this*
address → a new server is built for this person, with nothing left from the request before → the SDK checks the scope of
the tool and the form of the arguments → the tool calls the use case with the user from the token → the result, or the
text of an `AppError`, goes back. An unexpected error is logged here and stays vague for the model.

The protocol is stateless since its revision 2026-07-28, so several copies can run behind a balancer. Older clients are
served from the same tools.

## Writing a tool

- **Few and narrow.** One tool for one thing a person would ask for. Not "run a query", not one for every endpoint.
- The description says what it does, for whom, and what cannot be undone. It is all the model knows.
- Results are short and structured. A list has a limit. Text from people is a field, not part of a sentence of yours.
- An error says what to do next: `task_not_found: There is no such task. Use list-tasks for the ids.`
- `destructiveHint` lets the client ask the person first. It is a request to the client, not a protection.
- What costs money, sends something or deletes for good needs more than a tool call: prepare it here, and let the person
  confirm it in your own application.

## Tests

| What | Test | Uses |
|---|---|---|
| rules and their limits | `test/tasks/task.test.ts` | nothing |
| tools, as a client sees them | `test/tasks/task-tools.test.ts` | a real client, no port |
| tokens, and a model that obeys everything it reads | `test/security.test.ts` | the same |
| the port | `test/serve.test.ts` | a real connection |

For each new tool, extend the test with the obedient model: what is the worst it can do with it?

## Not included

- **An identity provider.** This server checks tokens and never issues them. `AUTH_ISSUER` has to be able to issue tokens
  for `PUBLIC_URL` with the scopes `tasks:read` and `tasks:write`. Clients that log people in by themselves also need the
  metadata documents: `oauthMetadataResponse` in the SDK.
- **A database.** Tasks are gone after a restart. Skill `/add-adapter`.
- **A limit on the number of calls** for each user. Put it into `app.ts`, or into the gateway in front.
- **A record of who called what.** Add it in `shared/tool-result.ts`, without the arguments, before this goes live.
