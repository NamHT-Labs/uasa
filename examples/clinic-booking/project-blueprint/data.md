# Data: Linden Clinics appointment booking

```mermaid
erDiagram
  CLINIC ||--o{ DOCTOR : employs
  CLINIC ||--o{ STAFF_USER : employs
  DOCTOR ||--o{ WORKING_HOURS : has
  DOCTOR ||--o{ SCHEDULE_EXCEPTION : has
  CLINIC ||--o{ APPOINTMENT : hosts
  DOCTOR ||--o{ APPOINTMENT : "is booked for"
  PATIENT ||--o{ APPOINTMENT : books
```

## clinics

Written only by Clinics & Doctors.

| Column | Type | Empty? | Meaning |
|---|---|---|---|
| id | bigint | no | |
| name | varchar | no | |
| time_zone | varchar | no | the zone in which working hours are written, such as `Europe/Berlin`; moments are stored in UTC |
| cutoff_minutes | int | no, 1440 | how long before the start a patient may still cancel or move (FR-04, Q-01, [ADR-0003](decisions/0003-configurable-cancellation-cutoff.md)) |

## doctors

Written only by Clinics & Doctors.

| Column | Type | Empty? | Meaning |
|---|---|---|---|
| id | bigint | no | |
| clinic_id | bigint | no | the one clinic this doctor works at (Q-04) |
| name | varchar | no | |
| slot_minutes | smallint | no | length of one bookable slot for this doctor, e.g. 15 |

Indexes: `clinic_id`, for the front desk's clinic view.

## doctor_working_hours

Written only by Clinics & Doctors.

| Column | Type | Empty? | Meaning |
|---|---|---|---|
| id | bigint | no | |
| doctor_id | bigint | no | |
| weekday | tinyint | no | 0-6 |
| start_time | time | no | |
| end_time | time | no | |

## doctor_schedule_exceptions

Written only by Clinics & Doctors.

| Column | Type | Empty? | Meaning |
|---|---|---|---|
| id | bigint | no | |
| doctor_id | bigint | no | |
| date | date | no | |
| kind | enum | no | `day_off`, `modified_hours` |
| start_time | time | yes | only for `modified_hours` |
| end_time | time | yes | only for `modified_hours` |

## patients

Written only by Patients.

| Column | Type | Empty? | Meaning |
|---|---|---|---|
| id | bigint | no | |
| name | varchar | no | |
| phone | varchar | no | also used to find/identify an existing patient |
| date_of_birth | date | no | also used as the second check on a booking reference |

Indexes: `phone`, to find an existing patient quickly.

## staff_users

Written only by Identity & Access.

| Column | Type | Empty? | Meaning |
|---|---|---|---|
| id | bigint | no | |
| clinic_id | bigint | no | which clinic this account is scoped to (Q-07) |
| doctor_id | bigint | yes | set only for a Doctor-role account, their own id |
| role | enum | no | `front_desk`, `doctor`, `clinic_manager`, `admin` |
| name, email, password_hash | varchar | no | standard login fields |

## appointments

Written only by Scheduling & Booking (the `reminder_sent_at` column is updated by Notifications).

| Column | Type | Empty? | Meaning |
|---|---|---|---|
| id | bigint | no | internal id, never shown to a patient |
| booking_reference | char(32) | no, unique | long random token; what a patient uses to find their appointment |
| clinic_id | bigint | no | |
| doctor_id | bigint | no | |
| patient_id | bigint | no | |
| slot_start | datetime (UTC) | no | |
| slot_end | datetime (UTC) | no | |
| status | enum | no | `booked`, `cancelled`, `completed`, `no_show` |
| reason_for_visit | text | no | sensitive — see security.md |
| created_by | enum | no | `patient`, `staff` |
| created_by_staff_id | bigint | yes | set only when `created_by = staff` |
| idempotency_token | char(32) | yes, unique | lets a retried booking request return the same appointment instead of erroring |
| previous_slot_start | datetime | yes | kept when an appointment is moved, for history |
| reminder_sent_at | datetime | yes | set once, by Notifications |
| cancelled_at, cancelled_by | datetime, enum | yes | `patient` or `staff` |

Keys and constraints:
- `UNIQUE (booking_reference)`, `UNIQUE (idempotency_token)`.
- A stored generated column `active_slot_key`, computed as `IF(status = 'booked', CONCAT(doctor_id, '-', slot_start), NULL)`, with `UNIQUE (active_slot_key)` — MySQL allows any number of `NULL`s in a unique index, so only the *currently booked* appointments compete for a doctor/slot pair; a cancelled appointment's key becomes `NULL` and frees the slot for the index.

Indexes: `(doctor_id, slot_start)` for availability lookups and the "my day" view; `(clinic_id, slot_start)` for the front-desk day view; `(patient_id)` for a patient's own appointments.

## How critical rules are enforced

| Rule | Enforced by | Requirement |
|---|---|---|
| No double booking | every transaction that books or moves **begins** with `SELECT id FROM doctors WHERE id = ? FOR UPDATE`, then looks for a Booked appointment with `slot_start < new_end AND slot_end > new_start`, then writes. The lock makes the second transaction wait until the first has finished, so it sees the new row. The `active_slot_key` unique index stays as a second guard, in case a path forgets the lock | FR-02 |
| Patient cutoff | computed in the Scheduling & Booking component at request time (`now() <= slot_start - clinic.cutoff_minutes`), never trusted from the client | FR-04 |
| Doctor sees only their own day | every query for the "my day" view adds `WHERE doctor_id = :session_doctor_id`, where the id comes from the staff session, never from input | FR-06 |
| Report stays inside one clinic | every report query adds `WHERE clinic_id = :session_clinic_id` | FR-07 |
| Slots come from working hours | slot generation reads `doctor_working_hours` and `doctor_schedule_exceptions` for the date in question before offering or accepting a slot | FR-01, FR-08 |

## Case walk

*Against the constraints above, as written.*

| Rule | Case | What the design does, step by step | Holds? |
|---|---|---|---|
| No double booking | the same booking submitted twice (e.g. a double click) | the second request carries the same idempotency token; the insert finds the existing row by `idempotency_token` and returns it instead of attempting a second insert | yes |
| No double booking | cancelled, then the same slot booked again (by anyone) | cancelling sets `status = cancelled`, so `active_slot_key` becomes `NULL`; a new booking for that doctor/slot can now insert and claim the key | yes |
| No double booking | partly overlapping times (9:00 to 9:30 exists, 9:15 is asked for) | the search for overlaps finds the existing row, 409 `slot_taken`. This does not depend on the grid of `slot_minutes`, so it also holds after a doctor's slot length was changed | yes |
| No double booking | exactly at the limit (one appointment ends exactly when another starts) | back-to-back is not an overlap (`slot_end = next.slot_start` does not satisfy the strict `<`/`>` comparison above), so it is allowed, and tested at the exact second | yes |
| No double booking | two in the same moment, equal | both ask for the lock on the doctor's row; the second waits, then finds the first appointment, 409 `slot_taken` | yes |
| No double booking | two in the same moment, overlapping but not equal (9:00 and 9:15) | the same lock: the second waits, then finds the overlap, 409. Without the lock both would be stored, because neither sees the other's row and the unique index only compares equal starts | yes |
| No double booking | a cancellation and a new booking in the same moment | the booking either still sees the Booked row and is refused, or sees it cancelled and succeeds; never two Booked rows | yes |
| No double booking | an appointment is moved onto a taken time | the move is one transaction under the lock; the overlap is found, nothing changes, the old time is kept | yes |
| No double booking | the request fails halfway through (e.g. the connection drops after commit but before the response reaches the client) and the client retries | the retry carries the same idempotency token, so it is matched to the already-committed row rather than attempted again | yes |
| Patient cutoff | exactly at the limit, 24 hours before to the second | `now <= slot_start - cutoff` is still allowed; one second later 409 `cutoff_passed` | yes |
| Patient cutoff | the wrong person: a correct reference, but a wrong phone number or date of birth | 404 `not_found`, the same answer as for an unknown reference. The reference is random and cannot be counted up; attempts are limited per reference and per address (security.md) | yes |

Every row was executed on MySQL 8.4: [script](../contracts/case-walk.sh), [output](../contracts/case-walk.output.txt), [migration](../contracts/migrations/0001_create_booking.up.sql).

## Kept for how long

| Data | Why we have it | Deleted |
|---|---|---|
| Patient name, phone, date of birth, reason for visit | needed to book and treat the patient, and to reach them by SMS | Assumption: anonymised 24 months after their last appointment, pending Q-05/Q-06; **open until confirmed with Hanna/legal** |
| Appointment history (status, times, who booked it) | the weekly report, and audit of the double-booking rule | kept alongside the patient data above; anonymising the appointment keeps the counts usable for reporting |
| Staff accounts | login | removed when a staff member leaves; no retention question for this kind of data |

## Existing data and later changes

The current spreadsheet of doctors' working hours is imported once, per clinic, by a one-off script before that clinic's go-live (task T-03 in plan.md); a clinic manager then confirms it once in the new screen rather than trusting the import blindly, since spreadsheets are known to drift. Schema changes afterwards go through versioned migrations, run during low-traffic hours (early morning, before clinics open), never by hand against the live database.
