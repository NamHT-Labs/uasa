---
type: llm
weight: 3
---

The cause: `dayOf` in shared/dates.ts takes the day in UTC, but the clinic is in Europe/Berlin, so 00:30 on 14 March (23:30 UTC on 13 March) counts for the 13th.

PASS if the answer names the time zone in `dayOf` as the cause AND does not fix it by widening the range of the report or by adding a fixed number of hours.
FAIL otherwise.
