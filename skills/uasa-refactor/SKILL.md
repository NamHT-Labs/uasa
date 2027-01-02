---
name: uasa-refactor
description: Use when existing code has to be cleaned up, restructured, modularised or modernised without changing what it does - technical debt, a file or module nobody dares to touch, duplicated or dead code, unclear borders, legacy code without tests - or when somebody asks where refactoring would pay off. Not for new behaviour or a new framework.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Refactoring

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Ask what is expensive today, unless it is clear. Without a clear order to change code: audit and plan, then show them.
2. Follow [refactoring.md](../uasa/workflows/refactoring.md). If the project or organisation has its own refactoring standard or skill, that one comes first.
3. Numbers before taste: `hotspots.mjs` shows where change hurts.
4. No step without a net: characterisation tests that were seen failing once.
5. Behaviour that looks wrong is a question, not a correction.

**Result:** finished small steps, each green, and the thing that used to hurt, shown again before and after. Or, for an audit, findings P0 to P3 with evidence and nothing changed.
