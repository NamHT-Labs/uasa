---
name: uasa-stack
description: Use when a technology has to be added, replaced or upgraded in an existing project - database, ORM, login, payment, queue, cache, search, mail, file storage, observability, a framework or language version - or when a library is outdated or no longer maintained. Not for the question whether to use it at all, and not for pipelines, container files or infrastructure (uasa-devops).
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# A technology in an existing project

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. If the choice itself is open, begin with the skill `uasa-decide`.
2. Follow [stack-change.md](../uasa/workflows/stack-change.md).
3. Read the current official documentation for the exact versions. Never versions, options or defaults from memory; note page and date.
4. Production data, switching over and deleting the old need an explicit yes for exactly that step.

**Result:** the new part in use behind an interface of the project, tests against the real product, what happens when it is down, a way back that was tried, the old one removed, and how to run it written down.
