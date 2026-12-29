---
name: uasa-build
description: Use when code has to be written from an approved blueprint - building the next milestone or task from plan.md, continuing work on a project that has project-blueprint/ with a status, or implementing requirements such as FR-01 or tasks such as T-05.
license: MIT
metadata:
  version: "1.6.0"
  requires: uasa
---

# Building from the blueprint

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Read `status.yaml`. G3 has to be `approved` or `waived`. If not, show what waits for a decision, and stop. If there is no blueprint, use the fast lane in [execution-policies.md](../uasa/core/execution-policies.md).
2. Take the first task in `plan.md` that is open and whose needs are met, or the one the user names. Say which one, and which tests it makes pass.
3. Follow [07-implementation.md](../uasa/workflows/07-implementation.md). Before the first task that needs data or an API, follow [contracts.md](../uasa/workflows/contracts.md). Before the first milestone, [scaffolding.md](../uasa/workflows/scaffolding.md).
4. Name the test identifiers in the tests (`AT-03`), so that they can be found again.
5. At the end of the milestone, run `check-blueprint.mjs --code` and [08-verification.md](../uasa/workflows/08-verification.md) for what changed.

**Result:** working code with tests that were red before, the output of the checks, the ticked task with that output, and what the user can try now.
