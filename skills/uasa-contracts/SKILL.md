---
name: uasa-contracts
description: Use when an approved data or API design has to become files - SQL migrations, a database schema, an OpenAPI specification, shared types - or when an existing schema or contract has to be proven against its rules on a real database.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Schema and contracts

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Only proving a schema that exists? No gate is needed: step 4 of [contracts.md](../uasa/workflows/contracts.md). Otherwise G3 has to be `approved` or `waived` (with `policy: autonomous` in `uasa.yaml` also `not-required`). Without a blueprint, `data.md` and `api.md` for this part come first: [05-system-design.md](../uasa/workflows/05-system-design.md); then set G3 to `waiting`, show them and stop. A waiver opens only what its note names.
2. Follow [contracts.md](../uasa/workflows/contracts.md).
3. Gaps you find go back into the blueprint before they go into a file. Expect some.
4. Only an empty throwaway database is used for the proof. Never one that contains data, whatever its name.

**Result:** migrations, the contract, a script for the case walk with its output, and the list of gaps. Where no database could run, "not run" in the first line.
