---
name: uasa-review
description: Use when a design, blueprint, architecture, pull request, module or whole codebase has to be reviewed for architecture, security, performance or correctness against its requirements, before a release or milestone, or when a second opinion is wanted.
license: MIT
metadata:
  version: "1.4.1"
  requires: uasa
---

# Review

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Ask only what cannot be seen: review *what*, and is there a special worry? Otherwise take the changes since the main branch; without changes, the part the user is working on.
2. Take the role in [principal-reviewer.md](../uasa/agents/principal-reviewer.md). If your platform has subagents and the user allows them, give it to one that has not seen the work; see [orchestration.md](../uasa/core/orchestration.md).
3. Follow [08-verification.md](../uasa/workflows/08-verification.md), only the parts that were asked for.
4. Try to refute each finding before you write it down.

**Result:** findings, worst first, each with the place, a concrete case and a fix, then *ready*, *ready after these fixes* or *not ready*. What you did not look at is part of the result. You change nothing unless the user asks.
