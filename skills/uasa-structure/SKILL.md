---
name: uasa-structure
description: Use when the folder or package structure of a project is in question - "which folders should we have?", "where do DTOs, entities, validators, constants and utils go?", "set up the enterprise structure", "is our structure right?", for backend, web or mobile, before a new project or when an existing one has grown untidy. Not for creating the project (uasa-new-project).
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Structure

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. **Look before you propose.** In an existing project, its habit is the rule: show where each kind of thing lies now, and what breaks the habit. A list of folders from the team comes before any recommendation.
2. Read [structure-backend.md](../uasa/knowledge/structure-backend.md) or [structure-frontend.md](../uasa/knowledge/structure-frontend.md).
3. For a new project, offer the two ways inside a feature with their price, recommend one, and let the user choose if they have not. Then follow [scaffolding.md](../uasa/workflows/scaffolding.md): starters ending in `-enterprise` have the classic folders.
4. Where no starter fits, give the tree and say that it is not tested. Add a check of the import rules.
5. Moving files of an existing project is a refactoring: [refactoring.md](../uasa/workflows/refactoring.md), in small steps, only after a yes.

**Result:** the tree, a table that says where each kind of thing goes and who may import whom, how that is checked, and what was not tested. No empty folders, and no claim that a layout is the standard of everyone.
