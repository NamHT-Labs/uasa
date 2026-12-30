# From the blueprint to schema and contract files

**Goal:** the data and API design as files that machines run and check, with every critical rule tried on the real database.
**Needs:** `data.md` and `api.md`, and G3 as for code. Only *proving* a schema that already exists needs neither: go to step 4.
**Write:** migrations and the API contract into the code of the project; the case walk as a script next to the tests.
**Knowledge:** [data.md](../knowledge/data.md), [api.md](../knowledge/api.md).

This step finds gaps that reading does not: a rule that uses a column no table has, two names for one state, a time without a zone. **Expect at least one.** Correct the blueprint first, then write the file.

## 1. Where does the truth live afterwards?

One place for each contract. Everything else is generated from it, or checked against it.

| The project | API contract | Schema |
|---|---|---|
| has schemas in code (Zod, Pydantic, Java records) | the code; export OpenAPI from it, and compare the export with `api.md` | - |
| has several clients in different languages, or none of the above | `openapi.yaml` by hand; server and clients are checked against it | - |
| uses a migration tool (Rails, Flyway, Alembic, Prisma ...) | - | its migrations, in its format and naming |
| has no tool yet | - | choosing one is a decision with a record; until then numbered SQL files |

Use what the starter or the project already has. Do not add a second way.

## 2. Go through the design, name by name

Make a list of every table, column, state, constraint and error code in `data.md` and `api.md`. Then:

- Every name a **rule** uses exists as a column or setting.
- Every **state** in the API exists in the table, and the other way round.
- Every **time** says in which zone; every amount in which currency; every text has a length.
- Every **requirement** of the API (limit, order, filter) can be answered by the schema, with an index.
- Every **error code** has a place where it is raised.

What is missing goes back into the blueprint, labelled like everything else, and into your report.

## 3. Write

- **Schema:** types, lengths, not null, defaults, foreign keys with what happens on delete, checks, and exactly the constraints of the case walk. One step per file. Each has a way back, or says that there is none.
- **Contract:** each call with its limits, results, *every* error code, and who may use it. One example for each important case. Nothing secret or personal in paths and queries.

## 4. Prove it

For changes to a schema that already holds data, first what locks, loses or breaks (PostgreSQL and MySQL, see [data.md](../knowledge/data.md)):

```sh
node <UASA home>/tools/migration-check.mjs <project> --since main
```

**The schema**, on an empty throwaway database of the same product and version as in production, never on one with data:

```sh
docker run -d --rm --name check-db -e MYSQL_ROOT_PASSWORD=x -e MYSQL_DATABASE=t mysql:8.4
```

1. Run all migrations up, down and up again.
2. Run **every row of the case walk** as statements: what must work works, what must fail fails *with the expected constraint*.
3. For "in the same moment", open two sessions. Let the first one hold its transaction open for a second, start the second one meanwhile, and count the rows afterwards. Then do the same **without** the lock or constraint: if that is not broken, your test proves nothing.
4. Stop the container.

A different product is no proof: SQLite says nothing about the locks of MySQL. If no database can run here, say **not run**, and leave the script for the team.

**The contract:** a linter for OpenAPI.

**Both against the design, in both directions:** `node <UASA home>/tools/check-blueprint.mjs <project folder> --code` compares tables, columns, allowed values, calls and error codes by name. It reads `.sql` files and `openapi.yaml` or `.json`; for anything else, compare by hand.

## 5. Report

What was written, the output of the proof, the gaps you found in the blueprint and how you closed them, and what still waits for an answer. An example with real output: `examples/clinic-booking/contracts` in the repository of UASA.
