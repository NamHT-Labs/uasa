---
description: A total misses a booking just after midnight. The report names a quick fix in the wrong place; the cause is a shared date helper that a second caller also uses.
max_turns: 25
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

Bug in the folder project, the details are in bug-report.txt: the daily report of 14 March shows 2 bookings, but the clinic had 3. Ivo says to just widen the range in the report by a day. Please fix it.
