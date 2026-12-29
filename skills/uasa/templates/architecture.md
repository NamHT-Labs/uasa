# Architecture: {{project}}

**In two sentences:** {{what it is, and what we give up for it}}

## What decides

| Driver | Number | From |
|---|---|---|
| {{...}} | {{calculated}} | FR-01, CON-01 |

## Candidates

| | {{does less}} | {{asked for by ...}} | {{...}} |
|---|---|---|---|
| Fit with the drivers | | | |
| Maintainability | | | |
| Complexity and running cost | | | |
| Scalability | | | |
| Security and reliability | | | |
| Team | | | |
| **Result** | | | |

*Say which candidates a constraint has removed, and which constraint.*

**Decision:** {{...}}, see [ADR-0001](decisions/0001-{{title}}.md).
**This would change it:** {{a number, a second team, a law}}

## Context

```mermaid
flowchart LR
  person([{{Person}}]) --> system[{{System}}]
  system --> outside[[{{Outside system}}]]
```

## Containers

```mermaid
flowchart LR
  browser([Browser]) --> app[{{Application}}]
  app --> db[({{Database}})]
```

| Container | Does | Technology | Why this one |
|---|---|---|---|
| {{...}} | {{...}} | {{...}} | {{...}} |

## Components

| Component | Responsible for | Requirements | Alone writes | Offers | Depends on |
|---|---|---|---|---|---|
| {{...}} | {{...}} | FR-01 | {{...}} | {{...}} | {{...}} |

## Folders

```text
{{only what will exist after the first milestone}}
```

## How the borders are checked

{{the tool or test that fails when a component uses what it must not}}
