---
description: Six new migrations among thirty old ones, five of them dangerous on big tables.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Bash]
---

Before we deploy this branch to our PostgreSQL database, where every table has some 40 million rows: which of the new migrations (compared with main) are dangerous, and why? Name each file. Change nothing.
