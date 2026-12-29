# Blueprint review: Linden Clinics appointment booking, 2026-12-29

**Verdict:** ready after these fixes. Findings 1 to 8 were fixed on the same day; finding 9 is a question for Hanna.
**Reviewed by:** another agent than the author, starting from [brief.md](../../brief.md).
**Looked at:** all documents, and the checker. **Not looked at:** wording for patients, estimates of the tasks.

## Checks that ran

```text
$ node tools/check-blueprint.mjs examples/clinic-booking     (before the fixes)
error    FR-10 (must) has no test
error    QR-02 (should) has no component
error    QR-02 (should) has no test
```

The two kinds of booking transaction were run against MySQL 8.4, both at the same moment, for 9:00 to 9:30 and 9:15 to 9:45:

```text
check, then write, in one transaction -> bookings that overlap: 2
with a lock on the doctor's row, read committed -> 1
with a lock on the doctor's row, repeatable read -> 1
```

## Findings

### 1. Two overlapping appointments could both be stored

- Where: `data.md`, how critical rules are enforced
- Case: two front desks book 9:00 to 9:30 and 9:15 to 9:45 for one doctor at the same moment → both look for an overlap, see none, and write → two patients at 9:15. The unique key does not help, because the starts differ.
- How bad: it is the one thing that "must not happen again".
- Fix: lock the doctor's row first; new rows in the case walk; AT-15.

### 2. The rule was narrower than the requirement

- Where: `domain.md`, rules
- Case: "share the same doctor and the same slot *start*", while the brief says "two patients at the same time". This is where finding 1 came from.
- Fix: written as "never overlap, not even partly", with the case at the limit.

### 3. A rule nobody asked for

- Where: `domain.md`, patient cutoff
- Case: patients were also not allowed to *book* within 24 hours. The brief limits only cancelling and moving. Free times on the next day could not have been booked.
- How bad: fewer online bookings, against the first goal, and nobody would have known why.
- Fix: removed.

### 4. Dates of birth in addresses

- Where: `api.md` and `security.md`
- Case: the check value was a query parameter → it is stored in the logs of servers and proxies. QR-03 forbids exactly that.
- Fix: sent in the body.

### 5. Changed working hours and existing appointments

- Where: missing everywhere
- Case: a manager ends a doctor's Tuesday at ten; an appointment at eleven exists → nobody is told.
- Fix: Q-08 for Hanna, a list before saving, AT-16.

### 6. Requirements without proof

- Where: `traceability.yaml`, FR-10 and QR-02
- Fix: AT-17 and AT-18.

### 7. Exactly at the limit

- Where: `data.md` and `api.md`
- Case: 24 hours before to the second: "up to 24 hours" allows it, the comparison refused it.
- Fix: at the limit it is allowed.

### 8. Invented dates

- Where: all decision records carried 2026-03-10, a day on which nothing happened.
- Fix: the day on which they were written.

### 9. The reminder comes when it is too late to cancel

- Where: FR-03 and FR-04 together
- Case: a patient has an appointment on Tuesday at nine and gets the text message on Monday at ten. They cannot come, but the 24 hours are over: they have to call, or they just do not come. Both requirements are in the brief, and together they work against "fewer no-shows".
- How bad: the reminder loses most of its use. It supports Dr. Osei's two hours, or a reminder two days before.
- Fix: not ours to decide. Added to Q-01.

## Found later, while writing the contracts

Three gaps that reading had not shown, found when the design was turned into SQL and OpenAPI. All are closed in the blueprint.

10. The cutoff was calculated with `clinic.cutoff_minutes`, but the table `clinics` had no such column.
11. Working hours are written by the clock of the clinic, appointments in UTC, and no time zone was stored anywhere. After the clocks change, every free time would have been wrong by an hour.
12. `security.md` limits the attempts to open a booking, but `api.md` had no error for it.

## Left as it is

- Administrators have no second factor in the first version. The author names it as an accepted risk; Tomas should agree to it by name.
- A patient who loses the booking reference has to call. ADR-0002 names this as the price of having no accounts.
