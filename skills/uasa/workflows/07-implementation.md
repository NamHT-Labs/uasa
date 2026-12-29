# Phase 7: Implementation

**Goal:** the code that was approved, in steps that can each be checked.
**Needs:** G3 `approved`, or `waived` by the user for this piece; with `policy: autonomous` in `uasa.yaml` also `not-required`.

## Before the first milestone

Follow [scaffolding.md](scaffolding.md). Afterwards these exist: the structure from `architecture.md`, one command that runs all checks, continuous integration, configuration from the environment, an error format, and an automatic check of the module borders. Look up current versions; do not write them from memory.

## For each task

1. Read the task, its requirements and its tests in the blueprint, and the code it touches.
2. Write the acceptance test, and see it fail for the right reason.
3. Write the least code that makes it pass, in the component that owns it.
4. Run the checks of the project. If it came from a starter, use its own skills `/add-module` and `/add-adapter`: they know its structure. Critical rules are tested against the real database, with two writers at once where the rule is about that.
5. Tick the task in `plan.md`, with the command and the last line of its output. What could not run stays open.

Turn data and API design into files with [contracts.md](contracts.md), before the first task that needs them. Data and API follow the blueprint: migrations that can run while the old version is still serving, contracts first, the server and its clients checked against the same definition.

## When the blueprint is wrong

It will be, somewhere. Stop at that point, not after building around it:

- **A detail** (a column, a name): correct the document together with the code, and mention it.
- **A decision or a requirement:** stop, describe what you found, propose a change, and go through [09-evolution.md](09-evolution.md). Other tasks may go on.

Never let the code and the blueprint disagree without a note.

## At the end of a milestone

Run [08-verification.md](08-verification.md) for what changed. Show the user what they can try. If a person reviews the code, prepare it with [handover.md](handover.md). Set G4 to `waiting` unless the policy is `autonomous`. G5 applies always.
