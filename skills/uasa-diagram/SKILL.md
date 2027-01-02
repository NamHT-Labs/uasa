---
name: uasa-diagram
description: Use when something should be shown as a picture - architecture, workflow, data flow, sequence, states, database tables, plan or timeline - from a description, code, a blueprint or a Mermaid text, for a README, documentation or a presentation, or when an existing diagram is unreadable.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Diagrams

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Which question should the picture answer, for whom? One picture for each question.
2. Follow [diagrams.md](../uasa/workflows/diagrams.md). Facts come from the source; every box exists and every arrow happens.
3. Draw with `diagram.mjs`, or with the skill `archify` if it is installed and the picture needs what only that offers.
4. Look at the result before you hand it over, and follow each arrow. If you could not look, say so.

**Result:** the description, an SVG for documents and an HTML page to explore, a line for the README, and one sentence on what the picture says.
