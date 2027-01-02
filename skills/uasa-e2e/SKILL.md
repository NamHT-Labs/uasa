---
name: uasa-e2e
description: Use when an application has to be tested like a user would use it - end-to-end or browser tests with Playwright or Cypress, the most important journeys, checking a change in the running app, small screens, keyboard, accessibility - or when end-to-end tests are flaky, slow or missing.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# Testing like a user

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Start the application and walk the journey yourself first. Without a browser, simulator or device, say so; never write tests for a page or screen you have only imagined.
2. Follow [e2e.md](../uasa/workflows/e2e.md).
3. Three to ten journeys. Everything else goes to a lower level: skill `uasa-test`.
4. Never against production, never with data of real people.

**Result:** journeys that fail at the right place when the feature is broken and are green five times in a row otherwise, pictures, faults found, duration.
