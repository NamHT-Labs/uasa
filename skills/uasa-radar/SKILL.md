---
name: uasa-radar
description: Use when somebody asks what to improve, add or modernise next, which new skills, tools or features would fit, whether a project is ready for coding agents, what is new in AI that concerns it, or for a regular check of a project. Proposes with evidence and builds nothing.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Radar

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Run `node <UASA home>/tools/radar.mjs <project>` (`<UASA home>` as its full path), and check each fact it reports before you pass it on.
2. Follow [radar.md](../uasa/workflows/radar.md): what the project shows, what only people know, what has changed outside.
3. Search for news on the topics that concern this project, at the source. Without search, say so.
4. At most seven proposals. Each with the place or person that led to it.

**Result:** `docs/radar.md` with proposals, first steps, what was looked at and *not* proposed, and sources with dates. Nothing is installed or built before the user says yes; each proposal names the skill that would do it.
