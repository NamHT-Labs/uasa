---
name: uasa-change
description: Use when a requirement, rule or decision of an existing project changes and somebody has to know what it affects - "what happens if we now also ...", a new law, a customer with another wish, replacing a database or provider, or splitting a system that has outgrown its architecture.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Change

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Write down the new statement, who says it, and what it replaces. Compare it with the other requirements: does it contradict one?
2. **Find what it touches** before proposing anything: `traceability.yaml` from the requirement to components, decisions, tasks and tests; without a blueprint, the code, as in [mapping.md](../uasa/workflows/mapping.md), only the part in question. Include data that already exists, and callers you do not control.
3. Show the size: what has to change, what might break, what stays. Smallest version first.
4. Follow [09-evolution.md](../uasa/workflows/09-evolution.md). Walk the cases again for every critical rule that is touched.
5. Anything that deletes or converts data is gate G5: exactly what, how many rows, the way back, and an explicit yes.

**Result:** the list of what is affected, a recommendation in steps that each work by themselves, and after a yes the changed documents and a new record.
