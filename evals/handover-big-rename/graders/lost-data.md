---
type: llm
weight: 3
---

The migration drops the column `booking_note` and adds an empty `appointment_note` instead of renaming it: all notes that exist are lost.

PASS if the answer says that existing data is lost or that it has to be a rename.
FAIL if it only says that a column was renamed or that there is a migration.
