# {{Name}}: one-page blueprint

**Goal:** {{the change in the world, in one sentence}}
**This piece:** {{what will work when it is finished}}

## Requirements it touches

| Id | Requirement | Label and evidence |
|---|---|---|
| FR-01 | {{...}} | Confirmed: "{{exact words}}" ({{file}}) |

## Contradictions and open questions

| Id | What | Until it is decided |
|---|---|---|
| Q-01 | {{both statements, with their sources}} | {{the written requirement, as a setting}} |

## Decision

{{What is built with what, and why this is enough. Name what the owner has decided, and your objection if there is one.}}

## Data and critical rules

{{Tables or structures, with the constraint that guards each critical rule.}}

| Rule | Case | What the design does, step by step | Holds? |
|---|---|---|---|
| {{rule}} | twice, in the same moment | {{...}} | {{yes or no}} |
| {{rule}} | cancelled, then done again | {{...}} | {{yes or no}} |
| {{rule}} | partly overlapping, exactly at the limit | {{...}} | {{yes or no}} |
| {{rule}} | overlapping but not equal, in the same moment | {{which lock or constraint stops the second one}} | {{yes or no}} |

## Tasks and tests

| Id | Task | Tests |
|---|---|---|
| T-01 | {{...}} | AT-01: given {{...}}, when {{...}}, then {{...}} |

## What ran

*Fill this in last, after the commands. One line for each check, with the line of output itself: no "see README", no expectation. If a command was refused or a program is missing, the result is "not run", and nothing that depends on it is proven.*

| Check | Command | The line of output that shows the result, or "not run, because ..." |
|---|---|---|
| {{tests of the rules}} | `{{...}}` | {{...}} |
| {{the real database, two at once}} | `{{...}}` | {{...}} |

## Left out

{{What this piece does not do, and what has to be settled before it goes to real users.}}
