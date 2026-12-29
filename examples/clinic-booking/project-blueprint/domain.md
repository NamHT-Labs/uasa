# Domain: Linden Clinics appointment booking

## Glossary

| Word | Meaning here | Not to be confused with |
|---|---|---|
| Clinic | One of the four outpatient locations. | "Linden" as a whole business. |
| Doctor | A clinician who sees patients at (we assume, Q-04) exactly one clinic. | Front-desk staff, who also work at a clinic but do not have patients. |
| Patient | A person being treated; not a system user with a login. | Staff users (front desk, doctor, clinic manager), who do log in. |
| Slot | One bookable unit of a doctor's working hours, e.g. a 15-minute block. | An appointment, which is a slot once a patient has taken it. |
| Appointment (booking) | A patient's claim on one doctor's slot, with a status. | A time in the doctor's working hours that is still free. |
| Working hours | The recurring weekly pattern of when a doctor is bookable, plus day-specific exceptions (time off, extra hours). | The clinic's opening hours in general, which are not separately asked for. |
| No-show | An appointment the patient did not attend; marked by staff after the time has passed. | A cancellation, which the patient or staff did on purpose, before the time passed. |
| Booking reference | A long, unguessable code a patient uses, together with their phone or date of birth, to find and change their appointment without an account. | A sequential appointment id, which must never be used for this. |

## Central things and their life

### Appointment

Identified by an internal id, and (for patients) a booking reference. Created by a patient online (FR-01) or by front-desk staff on a call (FR-05). Changed by a cancel, a move (new slot, same record) or a no-show mark. Ends as Cancelled, Completed or NoShow; a Booked appointment that is moved stays Booked, just at a new slot, with the previous slot kept for history.

```mermaid
stateDiagram-v2
  [*] --> Booked: patient online, or front desk
  Booked --> Booked: moved to a new slot (patient, >= cutoff; staff, any time)
  Booked --> Cancelled: patient, >= cutoff; or staff, any time
  Booked --> Completed: time has passed, nothing else happened
  Booked --> NoShow: time has passed, staff marks it (FR-09)
  Cancelled --> [*]
  Completed --> [*]
  NoShow --> [*]
```

### Doctor working hours

A weekly pattern (e.g. "Tuesdays 09:00-12:30") plus dated exceptions (a day off, a shortened day). Clinic managers maintain it (FR-08), replacing the Friday spreadsheet update. Changing it changes which slots are offered from that point on; it never rewrites an already-booked appointment. What happens to appointments that then lie outside the hours is Q-08.

## Rules

| Rule | Exactly | Requirement | Critical? |
|---|---|---|---|
| No double booking | Two Booked appointments of one doctor never overlap, not even partly, under any path that creates or moves an appointment, including two attempts at the same instant. One may start in the very minute in which another ends. | FR-02 | yes, because it already failed twice on paper and the clinics do not trust a repeat |
| Patient cutoff | A patient can cancel or move an appointment online while at least the clinic's cutoff remains before its start; at exactly the cutoff it is still allowed. Booking has no cutoff, because the brief names none. Staff have no cutoff. | FR-04, FR-05 | yes, it decides whether a late change counts as a cancellation (slot freed) or a no-show (counted against the clinic) |
| Doctor sees only their own day | Every read of appointments for the "my day" view is filtered to the doctor's own id, taken from their session, never from a value the caller supplies. | FR-06 | yes, patient confidentiality between doctors |
| Report stays inside one clinic | A clinic manager's weekly report only ever aggregates appointments whose clinic id matches their own staff account. | FR-07 | yes, same confidentiality concern, across clinics |
| Slots come from working hours | A slot can only be offered or booked if it falls inside the doctor's current working hours for that date and is not a dated exception (day off). | FR-01, FR-08 | yes, otherwise a patient could book a doctor who is not actually in |

## Workflows

### Patient books online

1. Patient picks a clinic, then a doctor at that clinic, then a free slot shown for that doctor (computed from working hours minus already-booked slots).
2. Patient enters name, phone, date of birth and reason for visit.
3. The appointment is created with status Booked and a booking reference; the patient sees and can save the reference.

Goes wrong when: the slot was taken by someone else between step 1 and step 3 — the booking is refused with "slot already taken" and the patient is shown the now-current list of free slots, not a stale one.

### Front desk books, moves or cancels for a caller

1. Front-desk staff finds the patient (by phone, or creates a new patient record) and the clinic's calendar.
2. They pick a doctor and a free slot (same availability rule as the patient flow) and create, move or cancel the appointment — with no cutoff check.

Goes wrong when: two front-desk staff at the same clinic try to book the same slot for two different callers at once — same double-booking rule applies; the second one is refused and re-offered the now-current free slots.

### Day-before reminder

1. Once a day, a scheduled job finds every Booked appointment starting in roughly 24 hours that has not yet had a reminder sent.
2. It sends one SMS per appointment and records that the reminder was sent, before moving to the next one.

Goes wrong when: the job is run twice for the same day (e.g. after a restart) — appointments already marked as sent are skipped, so nobody gets a second text.

### Weekly report

1. Once a week (or on request), count that clinic's appointments by status (booked that week, cancelled, no-show) for the period asked for.
2. Show the clinic manager only their own clinic's numbers.

Goes wrong when: an appointment was moved partway through the week — it is counted once, under its current status and current clinic, not once per clinic it ever touched.

## Areas

| Area | Owns | Asks others for | Kind |
|---|---|---|---|
| Scheduling & Booking | Appointment, slot availability, the double-booking and cutoff rules | working hours (Clinics & Doctors), patient identity (Patients) | core |
| Clinics & Doctors | Clinic, Doctor, working hours, exceptions | — | core |
| Patients | Patient record (name, phone, date of birth) | — | supporting |
| Notifications | the day-before reminder job, outbound SMS | upcoming appointments (Scheduling & Booking) | generic |
| Reporting | the weekly count per clinic | appointment history (Scheduling & Booking) | supporting |
| Identity & Access | staff accounts, roles, sessions, which clinic/doctor a staff account is scoped to | — | generic |
