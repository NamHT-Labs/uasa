---
name: uasa-test
description: Use when tests have to be written, repaired or judged - unit, integration, API, contract, property or load tests, a module without tests, a fault that must not come back, flaky or slow tests, tests that pass although something is broken, or the question what to test at all. For journeys in a browser or app use uasa-e2e.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Tests

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Run what exists first, twice.
2. Follow [test-writing.md](../uasa/workflows/test-writing.md): what would hurt, the lowest level that can see it, write, prove.
3. **Every new test was seen red** because you broke the rule on purpose.
4. A fault in the code is reported with its test. Production code is changed only if the user wants it.

**Result:** a table of promise, test, and how it was seen red; what is still unprotected; faults found. Never a weakened test, never coverage as the aim.
