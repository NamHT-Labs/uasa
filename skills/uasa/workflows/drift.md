# Does the code still follow the blueprint?

**Goal:** a short list of differences, and for each the answer to "which of the two is right?"
**Write:** `reports/<date>-drift.md` ([template](../templates/review-report.md)).

## 1. Let the tool find what can be counted

```sh
node <UASA home>/tools/check-blueprint.mjs <project folder> --code
```

It finds finished requirements whose tests nobody wrote, identifiers the blueprint does not know, tables, columns, calls and error codes that nobody designed, and modules without a component. Its notes say what it could *not* compare: read that yourself in step 2. For modules, `traceability.yaml` needs `places`: component → folder. If it is missing, write it first, from the code. Without Node.js, search for the identifiers by hand and say so.

A test that *names* `AT-03` need not test it. Open the tests of the critical rules, and break each rule once, in a copy of the project or with the user's yes: does the test notice?

## 2. Read what cannot be counted

| Compare | With |
|---|---|
| tables, constraints, states in `data.md` | the schema as it is after all migrations, from the database if you can |
| calls, rights, error codes in `api.md` | the routes, and what they really check |
| dependencies in `architecture.md` | the imports |
| each accepted record | its opposite: is there code that acts against it? |
| "What would change this" in the records | today's numbers |

## 3. Decide for each difference

| Verdict | Means | Then |
|---|---|---|
| **The code is wrong** | the blueprint still says what is wanted | a task, with a test |
| **The blueprint is outdated** | the code is better, or the decision was made elsewhere | correct the document; for a decision, write the record now, with today's date and the real reason |
| **Nobody decided** | it just happened | a question for the owner, with your recommendation |

Never adapt the blueprint in silence so that the difference disappears. Critical rules and access rights come first, names last.

## 4. Keep it small

Run the tool in the continuous integration of the project once it is green, and this whole comparison at the end of a milestone. If the same document is wrong every time, ask whether anybody needs it.
