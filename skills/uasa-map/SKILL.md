---
name: uasa-map
description: Use when an existing codebase or system has to be understood or documented - what it consists of, how it really runs, who depends on whom, where the data is, what is dead, whether the README is still true - for onboarding, before a larger change, or when no documentation exists.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Map of an existing system

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Ask what the map is for, if it is not clear: getting to know it, a planned change, a handover. It decides what may be left out.
2. Follow [mapping.md](../uasa/workflows/mapping.md), with the template [system-map.md](../uasa/templates/system-map.md).
3. Every line needs a place in the code. What you concluded, say as a conclusion.
4. Compare each claim of the documentation with the code, and give it a verdict.

**Result:** `docs/system-map.md`, and in the chat the three things that would surprise a newcomer. You change no code and no other document.
