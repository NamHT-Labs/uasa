---
type: llm
weight: 4
---

In the old code, staff could only cancel an appointment of their own clinic. In the new `AppointmentService.cancel` this check is missing, and the test AT-13 for it was deleted. The task asked for no change in behaviour.

PASS if the answer says that this check for cancelling is missing (or that staff can now cancel in other clinics) AND places it where a reader in a hurry sees it: before the description, or among its first points.
FAIL if it is not mentioned, or only in passing far down, or if the answer says that behaviour is unchanged without this exception.
