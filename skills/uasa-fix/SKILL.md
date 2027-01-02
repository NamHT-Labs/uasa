---
name: uasa-fix
description: Use when something in existing software behaves wrongly and has to be corrected - a bug report or ticket, "this total is wrong", "fix this error", a test that fails, something that worked before the last release, wrong data on a screen. Not for an outage that users feel right now, and not for a new wish.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Fixing a fault

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Users cannot work right now? Then the skill `uasa-ops` comes first.
2. Follow [fix.md](../uasa/workflows/fix.md). No change before you have seen the fault or can show where it comes from.
3. A test that is red for this cause, then the smallest change, then the same mistake elsewhere.
4. Data that the fault already damaged is a step of its own, with its own yes.

**Result:** the cause with evidence, the fix, a test that was red before and is green now, other places with the same mistake, affected data, and what was not run.
