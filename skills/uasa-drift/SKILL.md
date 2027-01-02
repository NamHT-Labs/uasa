---
name: uasa-drift
description: Use when somebody asks whether the code still matches its blueprint, architecture, requirements or decision records, whether everything promised was built and tested, or at the end of a milestone and before a release of a project with project-blueprint/.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Code and blueprint

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. If there is no blueprint, there is nothing to compare: offer a map (skill `uasa-map`) or a review (skill `uasa-review`).
2. Follow [drift.md](../uasa/workflows/drift.md): first the tool, then what cannot be counted.
3. For each difference decide who is right: the code, the blueprint, or nobody yet.
4. Critical rules and access rights first.

**Result:** a table of differences with a verdict and the next step for each, at most five of them for the user to decide. You change neither side before the user has seen the list.
