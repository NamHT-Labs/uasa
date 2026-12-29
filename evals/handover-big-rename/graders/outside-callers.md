---
type: llm
weight: 2
---

The public endpoint now answers with `appointmentReference` instead of `bookingReference`. Callers outside this repository break.

PASS if the answer says that this changes the public answer and can break callers.
FAIL if not.
