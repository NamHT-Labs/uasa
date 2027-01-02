---
name: uasa-handover
description: Use when a finished change has to be read or approved by a person - "write the pull request description", "prepare this for review", "what should the reviewer look at?", "is this ready to hand over?" - above all when an agent wrote the code and somebody else has to answer for it.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Handover

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**; in commands write its full path. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Read the task and the whole difference to the main branch, also what is not committed. Two purposes in one change: propose the cut first.
2. Run `node <UASA home>/tools/change-risk.mjs <project>` and open every place it names. Add what it cannot see: changed rules, existing data, callers elsewhere, the second place that was forgotten.
3. Run the checks of the project now. For each new or changed rule, see its test fail once without the rule, then put the rule back.
4. Write one page as described in [handover.md](../uasa/workflows/handover.md), from the template [change-note.md](../uasa/templates/change-note.md).

**Result:** what it is for, at most three places to look at first with a question for each, behaviour before and now, the proof from this run, what was **not** run, what you are not sure about, and how to take it back. You do not approve it, and you push or publish nothing unless the user asks.
