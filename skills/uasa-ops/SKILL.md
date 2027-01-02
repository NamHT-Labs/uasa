---
name: uasa-ops
description: Use when software that runs has to be released or repaired - "production is down", "users get errors since this morning", "find out why it is slow", "are we ready to go live?", releasing a version and taking it back, backups and recovery, or writing up an incident afterwards. A single wrong result is for uasa-fix.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Operations

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. **Is something broken for users right now?** Then start with "It is down" in [operate.md](../uasa/workflows/operate.md) and ask only what you cannot see: who is affected, since when, what changed. Otherwise take the part that fits: release, first release, afterwards.
2. On the live system you only read. Each step that changes it, a restart too, needs the exact command, the way back, and a yes for this step.
3. Keep a timeline with sources. Follow one failing request to the *first* unusual line. Test one explanation at a time against what you would see if it were false.
4. It is over when users can work again and the rest is cleaned up: waiting jobs, wrong data, unsent messages.

**Result:** during an outage, short messages: effect, what is known, the next step and who decides. Afterwards a report from [incident.md](../uasa/templates/incident.md) with cause, evidence, ruled-out explanations and few measures. For a release, the order, the numbers to watch and the value at which it is taken back. What you could not see is part of the result.
