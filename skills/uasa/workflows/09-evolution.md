# Phase 9: Evolution

**Goal:** the blueprint stays true, and changes stay small.

## A requirement changes

1. Record the new statement with its source. Keep the old one, marked as replaced.
2. Follow `traceability.yaml` from it: components, decisions, tasks, tests, data. That list is the size of the change. Show it before you start.
3. If a decision no longer holds, write a **new** record that replaces the old one. Accepted records are not edited, except for their status.
4. Repeat the case walk for every critical rule the change touches.
5. Update the documents in the same change as the code.

## The system has outgrown its architecture

Compare today's numbers with the "what would change this decision" part of the record. Without such a fact, the wish for a new architecture is a wish.

Move in steps that each work by themselves: put a border around one part inside the existing system, send all access through it, then move the part behind it, with old and new running side by side until they agree. Never a rewrite in one go. State for each step how to go back.

## Existing data and callers

- Schema: add, fill, switch over, remove, each its own release.
- APIs: add optional fields; for anything else, a new version with an end date for the old one. Know who calls.
- Deleting or converting data is G5, with a backup that was restored once.

## Keep it alive

At the end of a milestone, compare blueprint and code once, with [drift.md](drift.md). A document nobody needs any more is deleted; an outdated one is worse than none.
