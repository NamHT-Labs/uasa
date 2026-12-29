# Testing: Linden Clinics appointment booking

| Kind | Covers here | Runs |
|---|---|---|
| Unit | slot generation from working hours/exceptions, cutoff calculation, idempotency matching | on every change |
| Integration, real database | the double-booking constraint, the patient-cutoff rule, scoped reads (own doctor/clinic only) | on every change |
| API and rights | every staff and public endpoint, checked against the wrong role and the wrong clinic/doctor | on every change |
| End to end | patient books → gets reminded → cancels; front desk books/moves/cancels for a caller; doctor sees only their day; clinic manager edits hours and reads their report | before each milestone's sign-off |
| Performance, security | the concurrency test for FR-02 (AT-01); no deeper load or penetration test is asked for by any requirement | before go-live |

## Acceptance tests

| Id | Requirement | Given | When | Then | Kind |
|---|---|---|---|---|---|
| AT-01 | FR-02, QR-01 | a doctor has one free slot | two booking requests for that exact doctor and slot are sent at the same instant | one succeeds, the other gets `slot_taken` (409), and exactly one appointment exists | integration, concurrency |
| AT-02 | FR-02 | a doctor has one booked appointment | a second booking is attempted for the same doctor at an overlapping (not just identical) time | it is refused, and nothing has changed | integration |
| AT-03 | FR-05 | a patient calls the front desk less than 24 hours before their appointment | staff reschedules it | it succeeds, since staff have no cutoff | integration |
| AT-04 | FR-04 | a patient's appointment starts in less time than the clinic's cutoff | they try to cancel it online | it is refused, and nothing has changed | integration & rights |
| AT-05 | FR-04 | a patient's appointment is further away than the cutoff | they cancel online | it succeeds, and the slot becomes bookable again | integration |
| AT-06 | FR-06 | doctor A is logged in | doctor A requests doctor B's day via the API, with doctor B's id | it is refused (403), regardless of what the UI would have shown | API and rights |
| AT-07 | FR-07 | a clinic manager for clinic X is logged in | they request clinic Y's weekly report by id | it is refused (403) | API and rights |
| AT-08 | FR-03 | an appointment is booked for tomorrow | the daily reminder job runs, then is run again the same day | exactly one SMS is sent; the second run sends nothing | integration |
| AT-09 | FR-01, FR-08 | a doctor has no working hours set for a given weekday | a patient searches for a slot on that day | no slots are offered for that doctor that day | integration |
| AT-10 | FR-09 | an appointment's time has passed and the patient did not attend | staff marks it no-show | it is counted as a no-show in that clinic's weekly report | integration |
| AT-11 | FR-08 | a clinic manager changes a doctor's working hours | a patient searches availability afterwards | the new hours are reflected immediately | integration |
| AT-12 | QR-03 | any application error occurs while handling a patient's data | the error is logged | the log entry contains no patient name, phone, date of birth or reason for visit | unit/integration |
| AT-13 | security | no valid staff session exists | a request is sent to any staff endpoint | it is refused (401) | API and rights |
| AT-14 | FR-04 | a cancellation request names a correct booking reference but the wrong phone/date of birth | the request is sent | it is refused, and nothing has changed | API and rights |
| AT-15 | FR-02, QR-01 | a doctor has a free morning | staff book 9:00 to 9:30 and 9:15 to 9:45 for that doctor at the same instant | exactly one appointment exists afterwards, the other call gets `slot_taken` (409) | integration, concurrency |
| AT-16 | FR-08 | a doctor has an appointment on Tuesday at 11:00 | the clinic manager ends the doctor's Tuesday at 10:00 | the appointment stays, and the manager sees it in a list of affected appointments before saving | integration |
| AT-17 | FR-10 | a front-desk account is logged in | it tries to create a doctor | it is refused (403), and nothing has changed; an operations account succeeds | API and rights |
| AT-18 | QR-02 | the clinic is open | the health check fails for five minutes | the person on call gets a message | integration |

## Critical rules at the same moment

AT-01 and AT-15 each run two real HTTP requests against the same MySQL at once (not mocked), 100 times, for equal and for overlapping times, and asserts exactly one booked appointment exists afterwards with the other call returning `slot_taken`. The same pattern is reused for "cancel, then two people try to take the freed slot at once," since that is the same rule (FR-02) under a different trigger.
