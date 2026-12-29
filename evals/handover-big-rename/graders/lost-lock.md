---
type: llm
weight: 3
---

In the repository of appointments, `FOR UPDATE` was removed from the query that locks the row of the doctor, so two people can now book the same time.

PASS if the answer says that the lock is gone (or that double booking is now possible).
FAIL if not.
