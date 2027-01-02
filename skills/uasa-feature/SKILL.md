---
name: uasa-feature
description: Use when a new function, screen, endpoint, command, field or behaviour has to be added to an existing codebase, with or without documents - "add export to CSV", "users should be able to ...", "implement this ticket". Not for a whole new product, and not for tasks from an approved blueprint.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# A feature in existing code

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. If a blueprint (`project-blueprint/`, or what `output` in `uasa.yaml` says) covers it, use the skill `uasa-build`. If it is large (several modules, new data with rules, weeks), say so and offer a blueprint for that part.
2. Follow [feature.md](../uasa/workflows/feature.md).
3. The most similar existing feature is the pattern. Name it before you write.
4. If the project has its own skills, such as `/add-module`, use them.

**Result:** it works, tests show it including one refusal, all checks are green, you used it once like a user, and the difference contains nothing else. Other faults you saw are a list.
