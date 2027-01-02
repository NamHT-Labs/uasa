---
name: uasa-review
description: Use when somebody asks whether something is safe or good - "is this safe to merge?", "review this pull request", "which of these migrations are dangerous?", "is the design sound?" - for a change, design, module, codebase or database migrations, before a merge, release or deploy, or when a second opinion is wanted.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Review

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**; in commands write its full path. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Ask only what cannot be seen: review *what*, and is there a special worry? Otherwise take the changes since the main branch; without changes, the part the user is working on.
2. Take the role in [principal-reviewer.md](../uasa/agents/principal-reviewer.md). If your platform has subagents and the user allows them, give it to one that has not seen the work; see [orchestration.md](../uasa/core/orchestration.md).
3. Follow [08-verification.md](../uasa/workflows/08-verification.md), only the parts that were asked for.
4. Database migrations among the changes? Run `node <UASA home>/tools/migration-check.mjs <project> --since <main branch>`, and judge each finding by the size of the table and what still runs.
5. Try to refute each finding before you write it down.

**Result:** findings, worst first, each with the place, a concrete case and a fix, then *ready*, *ready after these fixes* or *not ready*. What you did not look at is part of the result. You change nothing unless the user asks.
