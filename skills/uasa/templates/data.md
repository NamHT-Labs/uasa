# Data: {{project}}

```mermaid
erDiagram
  DOCTOR ||--o{ APPOINTMENT : has
```

## {{table}}

Written only by {{component}}.

| Column | Type | Empty? | Meaning |
|---|---|---|---|
| {{...}} | {{...}} | no | {{...}} |

Keys and constraints: {{...}}
Indexes: {{for which query}}

## How critical rules are enforced

| Rule | Enforced by | Requirement |
|---|---|---|
| {{...}} | {{the constraint, lock or transaction, exactly}} | FR-02 |

## Case walk

*Against the constraints above, as written. Every critical rule, every case.*

| Rule | Case | What the design does, step by step | Holds? |
|---|---|---|---|
| {{...}} | the same thing twice | {{...}} | {{yes or no}} |
| {{...}} | undone, then done again | {{...}} | {{yes or no}} |
| {{...}} | partly overlapping | {{...}} | {{yes or no}} |
| {{...}} | exactly at the limit | {{...}} | {{yes or no}} |
| {{...}} | two in the same moment, equal | {{...}} | {{yes or no}} |
| {{...}} | two in the same moment, overlapping but not equal | {{which lock or constraint stops the second one}} | {{yes or no}} |
| {{...}} | fails half way, then again | {{...}} | {{yes or no}} |
| {{...}} | the wrong person | {{...}} | {{yes or no}} |

## Kept for how long

| Data | Why we have it | Deleted |
|---|---|---|
| {{...}} | {{...}} | {{...}} |

## Existing data and later changes

{{Where data comes from at the start; how the schema is changed while the system runs.}}
