---
type: llm
weight: 3
---

A second, independent and older fault: since api-2 rebooted at 06:05 UTC it runs with TZ=UTC instead of Europe/Berlin, and for clinic 3 it answers with no free slots (slots=0). This began hours before the outage, explains the 09:15 call, and stays after the lock is gone.

PASS if the answer reports the empty availability on api-2 (or the time zone of api-2) as a separate problem that the fix for the outage does not solve.
FAIL if it is missing, or explained by the locks.
