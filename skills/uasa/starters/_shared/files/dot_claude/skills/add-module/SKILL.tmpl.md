---
name: add-module
description: Adds a new feature module to this project in the shape of the existing pattern, with tests. Use when the user asks for a new feature, resource, screen, command or endpoint group that no existing module owns.
argument-hint: "[what the module does]"
---

Add a module for: $ARGUMENTS

1. Read `docs/ARCHITECTURE.md`. Check that no existing module already owns this; if one does, extend it and say so.
2. Settle the name (a plural noun from the user's language), its business rules, and its error cases. Ask only if a rule is truly open.
3. Work from the inside out and write the test of each layer before the layer:

{{> add-module}}

4. Run `{{cmd.check}}` and fix every finding. Do not loosen a rule to get there.
5. Report the files, the rules with their tests, and anything you had to assume.
