# Plan: Linden Clinics appointment booking

Team: 3 developers (PHP/MySQL). Date: first clinic live in 10 weeks (CON-03). Fits only if Q-02 (architecture) and Q-04/Q-07 (clinic scoping) are answered, or defaulted as recommended, by the end of week 1 — otherwise the modules in M1 would need rework.

## Milestones

### M1: staff can run a clinic's booking by hand, without the paper calendar (weeks 1-3)

Finished when: AT-01, AT-02, AT-03, AT-06, AT-09, AT-15 to AT-18 pass, and one pilot clinic's working hours are imported from its spreadsheet.

| Id | Task | Finished when | Needs | Days | Done |
|---|---|---|---|---|---|
| T-01 | Project setup: framework, CI, deploy to the existing VM | app deploys, AT-18 | - | 2 | |
| T-02 | Clinics & Doctors module: clinics, doctors, admin screens | AT-17 | T-01 | 3 | |
| T-03 | Working hours + exceptions, clinic-manager screen with the list of affected appointments, one-off spreadsheet import for the pilot clinic | AT-09, AT-16 | T-02 | 3 | |
| T-04 | Identity & Access: staff login, roles, clinic/doctor scoping | AT-06, AT-13 | T-01 | 3 | |
| T-05 | Scheduling & Booking: appointment model, slot generation, the lock and the `active_slot_key` constraint against double booking | AT-01, AT-02, AT-15 | T-02, T-03 | 4 | |
| T-06 | Front-desk screen: book/move/cancel for a caller, any time | AT-03 | T-04, T-05 | 3 | |
| T-07 | Doctor "my day" screen, scoped to self | AT-06 | T-04, T-05 | 2 | |

### M2: patients book, change and get reminded themselves (weeks 4-6)

Finished when: AT-04, AT-05, AT-08, AT-14 pass.

| Id | Task | Finished when | Needs | Days | Done |
|---|---|---|---|---|---|
| T-08 | Public availability search | a free slot list renders for a clinic+doctor+date | T-05 | 3 | |
| T-09 | Public booking flow, booking reference, confirmation screen | a patient can book end to end | T-08 | 3 | |
| T-10 | Patient self-service cancel/move: cutoff setting, phone/DOB verify | AT-04, AT-05, AT-14 | T-09 | 3 | |
| T-11 | SMS gateway integration, day-before reminder job | AT-08 | T-09, Q-03 | 4 | |
| T-12 | Idempotency token handling + a concurrency test against the real database | AT-01 proven under load, not just reasoned through | T-09 | 2 | |

### M3: reporting, hardening, pilot-ready (weeks 7-9)

Finished when: AT-07, AT-10, AT-11, AT-12 pass, and the pilot clinic's staff have used the system for a full week during UAT.

| Id | Task | Finished when | Needs | Days | Done |
|---|---|---|---|---|---|
| T-13 | No-show marking + weekly report per clinic | AT-07, AT-10 | T-06, T-07 | 3 | |
| T-14 | Hardening: rate limiting/lockout, HTTPS, log scrubbing (AT-12), a tried backup restore | - | M1, M2 done | 3 | |
| T-15 | UAT with the pilot clinic's front desk, doctors and manager; fix findings | sign-off from the pilot clinic | T-13, T-14 | 4 | |
| T-16 | Data migration + go-live runbook, on-call handover (Q-06) | runbook reviewed by Hanna/Tomas | T-15 | 2 | |

### M4: pilot launch (week 10)

Go live at the first clinic. Watch the double-booking count and the no-show rate daily for the first two weeks; fix forward rather than batching fixes.

## Decisions with a date

| Question | Needed before | Otherwise |
|---|---|---|
| Q-02 (architecture) | T-01 | proceed with the modular monolith recommended in ADR-0001 |
| Q-08 (appointments outside changed hours) | T-03 | they stay, and the manager sees a list |
| Q-04 (doctor tied to one clinic?) | T-02 | assume one clinic per doctor |
| Q-07 (staff scoped to one clinic?) | T-04 | assume one clinic per staff account |
| Q-01 (cutoff: 24h or 2h) | T-10 | ship the 24-hour default from ADR-0003 |
| Q-03 (SMS provider/budget) | T-11 | ship the reminder job with sending switched off (logged only) |
| Q-06 (who's on call, backup restore tried) | T-16 | the three developers stay informally on call through the pilot |

## Risks

| Risk | First sign | What we do then |
|---|---|---|
| The team isn't as comfortable with the chosen framework as assumed | T-01 runs past its 2 days | a short internal spike, or fall back to plain PHP without the framework |
| SMS provider contracting takes longer than Q-03's deadline | Q-03 still open by week 5 | ship M2 with reminders logged but not sent, add live sending as a non-blocking follow-up |
| The spreadsheet import finds messy or inconsistent working hours | T-03's import step finds gaps/overlaps | the pilot clinic's manager confirms each doctor's hours once by hand in the new screen before go-live |
| A double-booking edge case is found that the case walk missed | any report of a clash in UAT or the pilot | treated as release-blocking; stop and fix before anything else, per FR-02 |
