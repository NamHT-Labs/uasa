# Security and recovery: Linden Clinics appointment booking

## What is worth protecting

| Data or function | What happens to people if it leaks, changes or stops |
|---|---|
| Patient name, phone, date of birth, reason for visit | embarrassment or harm if a visit reason becomes known to the wrong person; identity-theft risk from name+DOB+phone together |
| Doctor's schedule / the booking itself | a tampered or deleted appointment means a patient simply does not get seen |
| Double-booking rule | if it is bypassed, two patients turn up for one doctor — the exact failure this project exists to stop |
| Staff accounts | a compromised front-desk or clinic-manager account can read or move any patient's appointment at that clinic |

## Who may do what

| | Patient (no account) | Front desk | Doctor | Clinic manager | Admin (ops) |
|---|---|---|---|---|---|
| Book/move/cancel their own appointment, within cutoff | yes | — | — | — | — |
| Book/move/cancel any appointment at their clinic, any time | — | yes | — | yes | yes |
| View a doctor's own day | — | — | own only | — | — |
| Mark no-show / completed | — | yes | yes, own patients | yes | yes |
| Edit working hours | — | — | — | own clinic's doctors | yes |
| View the weekly report | — | — | — | own clinic | all clinics |
| Create/edit clinics and doctors | — | — | — | — | yes |

Checked on the server, for the object and not only the role: every query in Scheduling & Booking, Reporting and Clinics & Doctors takes the caller's `clinic_id` (and, for the doctor role, `doctor_id`) from their session and adds it as a filter — never from a value the client supplies (see data.md, "How critical rules are enforced"). This is what AT-06, AT-07 and AT-13 test directly, not just through the screens.

## Threats

| Entry point | Who would misuse it, and how | What stops them | Left over |
|---|---|---|---|
| `POST /v1/appointments/{reference}/open`, `/move`, `/cancel` (public) | someone guesses or brute-forces a reference to read or cancel another patient's appointment | the reference is a long random token (not sequential), a phone/DOB check is required, and repeated failed attempts from one source are rate-limited/locked out | a very patient, distributed attacker — accepted for v1, revisit if observed |
| `POST /v1/appointments` (public) | scripted bulk booking to hoard a clinic's slots | per-IP/per-phone rate limiting; a CAPTCHA can be added if abuse is actually seen | a determined attacker using many IPs — accepted for v1 |
| Staff login | password guessing or credential stuffing | framework-standard password hashing, account lockout after repeated failures, HTTPS only | staff reusing a password breached elsewhere — recommend optional two-factor for the admin role once there is time; tracked as a baseline exception below |
| `GET /v1/staff/doctors/me/day` | a doctor account trying to view another doctor's day by changing an id in the request | the server always uses the session's own `doctor_id`; no client-supplied doctor id is ever trusted for this call | none identified for v1 |
| `GET /v1/staff/clinics/me/reports/weekly` | a clinic manager requesting another clinic's report | same pattern, session-derived `clinic_id` | none for v1, unless Q-07 later allows cross-clinic staff |

## Sensitive data

Patient name, phone, date of birth and reason for visit live only in the `patients` and `appointments` tables (data.md), read only by the modules and roles in the table above. They must never appear in application logs, error messages, or URLs (QR-03; verified by AT-12) — the phone number or date of birth that opens a booking is sent in the body of the request, because addresses end up in the logs of servers and proxies. Encrypted in transit (HTTPS everywhere) and at rest, if the managed MySQL provider offers disk encryption — confirm this with the provider before go-live. Deleted or anonymised after the retention period in data.md (open until Q-05/Q-06 are answered).

Laws that may apply: open question Q-05, for Hanna/legal counsel. *Not a legal judgement.*

## When something fails

| What | Who notices, and how | What users can still do | Back within |
|---|---|---|---|
| Database lost or unreachable | staff report the booking screen is down; an automated alert if one is set up (part of Q-06) | staff fall back to the phone, as today; nothing patient-facing works until it's back | depends on the managed provider's restore time — confirm and record once tested |
| SMS gateway down | the reminder job's failure alert (api.md) | bookings continue as normal; reminders are delayed or skipped for that day, which shows up in the weekly report | outside our control; the job catches up once the provider recovers |

Backups: the managed MySQL provider's automated backups are assumed to exist; their frequency, retention and restore process must be confirmed, and a restore actually tried once before go-live (Q-06) — "a backup was restored successfully, and the date is known" cannot be answered yet. Data that may be lost in the worst case: anything booked since the last backup snapshot.

## Exceptions from the baseline

- **"Administrators have their own accounts with a second factor."** Not built for the first version — the admin role has very few holders (operations staff) and the ten-week deadline doesn't leave room for it. Accepted risk; revisit before the system handles more than the pilot clinic. All other baseline lines apply as written.
