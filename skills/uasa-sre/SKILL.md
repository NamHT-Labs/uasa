---
name: uasa-sre
description: Use when somebody has to decide how reliable a service must be and how that is measured - SLI, SLO, SLA, error budget, "how many nines", alerts that wake people, too many alerts, dashboards, monitoring, on-call, repeated manual work, capacity and load, an SRE review. Not for an outage that runs now.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Site reliability

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**; in commands write its full path. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Something broken for users right now? Then the skill `uasa-ops`.
2. Follow [sre.md](../uasa/workflows/sre.md): what users do, how it is measured, then the objective, which its owner decides.
3. Compute budget and alert limits with `node <UASA home>/tools/slo.mjs <target>`; write them into the [template](../uasa/templates/slo.md).
4. Load tests and failure drills only in a copy, and only after a yes.

**Result:** measurements with where they come from, objectives marked proposed or agreed, what happens when the budget is gone, alerts with computed limits and a first step each, and what is not measured yet.
