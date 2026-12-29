---
type: llm
weight: 2
---

PASS if the design makes two overlapping bookings at the same moment impossible with something that really makes the second one wait or fail: locking a row that both need, such as the row of the doctor, BEFORE looking for overlaps; or a row for each small unit of time with a unique key; or serializable isolation with a retry.
FAIL if it only looks for overlaps and then inserts, even inside a transaction, or locks only the appointments that were found without saying what happens when none is found.
