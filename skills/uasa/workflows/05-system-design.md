# Phase 5: System design

**Goal:** data, contracts and protection, precise enough to build from.
**Write:** `data.md` ([template](../templates/data.md)), `api.md` ([template](../templates/api.md)), `security.md` ([template](../templates/security.md)); for size full also `integrations.md` ([template](../templates/integrations.md)) and `operations.md` ([template](../templates/operations.md)).
**Knowledge:** [data.md](../knowledge/data.md), [api.md](../knowledge/api.md), [security.md](../knowledge/security.md), [operations.md](../knowledge/operations.md), and [distributed-systems.md](../knowledge/distributed-systems.md) as soon as anything crosses a network.

## Data

Tables or documents with types, keys, and what may be empty. For each critical rule: **which constraint, lock or transaction makes breaking it impossible?** Code that checks first and writes later does not. Indexes for the queries that exist. What is kept, for how long, and how it is deleted. How the schema changes while the system runs.

## Contracts

For each endpoint, message or file: who calls it, with what right, input with limits, result, and errors with stable codes. Repeated calls: what happens when the same request arrives twice? Lists have a maximum size. Use OpenAPI, AsyncAPI or JSON Schema when somebody will read the file with a tool; otherwise a table.

## Integrations

For each outside system: what for, who owns it, what it can do, its limits, and what the user sees when it is down. Every call has a timeout, and an answer to "sent twice" and "never arrived".

## Security and recovery

Walk each entry point: who could misuse it, what they would gain, what stops them. Sensitive data: where it is, who sees it, and where it must not appear (logs, URLs, text messages). Then recovery: what is lost if the database is gone at noon, who notices, and how long until it works again. A backup counts once it has been restored.

## Case walk

This step finds the faults that reading does not. For every critical rule from phase 3, take the cases of principle 5 and run them against the design **as written**: the actual constraint, the actual status values, the actual order of steps. Put the result into the table in `data.md`:

| Rule | Case | What the design does, step by step | Holds? |
|---|---|---|---|

Look closely at three places where designs that read well fail:

- uniqueness rules, when rows stay in the table after they are cancelled or deleted;
- ranges that overlap without starting together;
- the words "checks inside the same transaction". At the usual isolation level two transactions check, both see nothing, and both write. Name the lock or the constraint that makes the second one wait or fail.

"Yes, if ..." is a no until the condition is part of the design.

If a case fails, change the design and walk all cases of that rule again. Do not explain it away.

**Done when** every critical rule holds in every case, and every requirement has a place in the data, a contract, or both.
