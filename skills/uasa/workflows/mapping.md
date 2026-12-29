# Mapping an existing system

**Goal:** a picture of what *is*, which a new developer can trust, because every line leads to a file.
**Write:** `docs/system-map.md`, or where the project keeps such documents ([template](../templates/system-map.md)).

The documentation says what somebody intended, the code what runs. Where they differ, the code is right and the difference is a finding.

## 1. Read in this order

1. **What starts?** Entry points, start scripts, containers, scheduled jobs, workers. Also things outside the main folder: scripts, cron, infrastructure files.
2. **What comes in and goes out?** Routes, queues, files, outside systems, environment variables. Search for the clients and addresses, not for the names in the README.
3. **Where is the data?** Stores that are really created, and who writes each table. A dependency in the package file does not prove use; a class that nobody creates does not either.
4. **What depends on what?** Real imports between modules, and what they pass each other. Use a tool of the language if there is one.
5. **What is alive?** Modules nobody registers or imports. Say "no caller found", not "unused": something outside may call it.
6. **What is protected?** Run the tests and checks, and quote the result.
7. **What does the history say?** `node <UASA home>/tools/hotspots.mjs` or `git log` for files that change most, and together. Two modules that always change together are one module, or a hidden contract.

For a large system, map the deployables first, then only the part the question is about. Say what you left out.

## 2. Compare with what is written

Take each statement about the structure from README, docs and diagrams and give it a verdict: **true** (with the place), **not true** (with what is there instead), or **not found**.

## 3. Judge, separately

First the facts, without adjectives. Then a section of its own with at most seven observations that matter for the question: what makes changes expensive, what could break, what surprised you. Each has a place, a consequence, and how sure you are. No rewrite proposals unless somebody asked.

## 4. Draw

Follow [diagrams.md](diagrams.md). One diagram of deployables and stores, one of modules with their real dependencies. Mark dependencies that go around a border. If the picture has more than about twelve boxes, draw two.

**Done when** somebody who knows the system would find nothing invented, and somebody who does not could find the code for any box.

Changing it afterwards: [04-architecture.md](04-architecture.md) for a decision, [09-evolution.md](09-evolution.md) for the steps.
