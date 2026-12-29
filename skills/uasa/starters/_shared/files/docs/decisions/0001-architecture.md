# 1. {{pattern}}

- Date: {{date}}
- Status: accepted

## Context

{{description}}

The project starts from the `{{starter}}` starter of UASA: {{stack}}.

## Decision

Use **{{pattern}}**, as described in [ARCHITECTURE.md](../ARCHITECTURE.md). The import rules are checked by `{{cmd.arch}}`.

It fits when: {{whenToUse}}

## Consequences

- Business rules can be tested without a server, a database or a browser.
- There are more files than in the shortest possible solution. That is the price of being able to change one part alone.
- Reconsider when this becomes true: {{whenNotToUse}}
