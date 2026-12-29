# System map: {{system}}, {{today, from the clock of the computer}}

**In three sentences:** {{what it is, how it runs, what a newcomer has to know first}}
**Looked at:** {{version or commit, folders}} **Not looked at:** {{...}}

## What runs

| Deployable or job | Started by | Does | Where |
|---|---|---|---|
| {{...}} | {{...}} | {{...}} | `{{file}}` |

```mermaid
flowchart LR
  user([{{User}}]) --> app[{{Application}}]
  app --> store[({{Store}})]
```

## In and out

| Direction | What | With whom | Where |
|---|---|---|---|
| {{in}} | {{...}} | {{...}} | `{{file}}` |

## Data

| Data | Stored in | Written by | Read by | Survives a restart? |
|---|---|---|---|---|
| {{...}} | {{...}} | {{...}} | {{...}} | {{...}} |

## Modules

| Module | Does | Depends on | Goes around a border? |
|---|---|---|---|
| {{...}} | {{...}} | {{...}} | {{no, or the file}} |

```mermaid
flowchart TD
  a[{{Module}}] --> b[{{Module}}]
```

## What the documentation says

| Statement | Source | Verdict | Evidence |
|---|---|---|---|
| "{{exact words}}" | {{README.md}} | {{true, not true, not found}} | `{{file}}` {{what is there}} |

## Checks

```text
{{command and the end of its output, or: not run, because ...}}
```

## Observations

| | What | Consequence | How sure |
|---|---|---|---|
| 1 | {{...}} (`{{file:line}}`) | {{...}} | {{seen in the code, inferred, suspected}} |
