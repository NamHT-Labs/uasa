# Architecture: Linden Clinics appointment booking

**In two sentences:** One PHP web application with clear internal modules, one MySQL database, running on the server and VM already paid for. We give up independent per-module scaling and deployment in exchange for a system three PHP/MySQL developers can actually finish and run in ten weeks.

## What decides

| Driver | Number | From |
|---|---|---|
| Team size and skill | 3 developers, PHP + MySQL, no Kubernetes experience | CON-01 |
| Infrastructure already paid for | 1 managed MySQL server, 1 small VM | CON-02 |
| Deadline | first clinic live in 10 weeks | CON-03 |
| Real load | ~300 bookings/day, 4 clinics, 22 doctors — a few requests/minute at peak | CON-04 |
| Zero tolerance for double booking | 0 overlapping appointments, ever | FR-02 |

## Candidates

| | Modular monolith (does less) | Monolith, single undivided codebase | Microservices on Kubernetes + Kafka (Tomas's wish) |
|---|---|---|---|
| Fit with the drivers | good — matches skills, infra and deadline | good on infra/deadline, weak on FR-02's module boundaries | poor — needs skills and infra the team doesn't have, in a 10-week window |
| Maintainability | good, if module boundaries are kept | degrades fast as it grows (everything touches everything) | good in theory, costly in practice at this size |
| Complexity and running cost | low — one deployable, existing infra | lowest to start, highest to keep clean | high — a cluster, a broker, new ops skills to learn |
| Scalability | more than this load will ever need | same | far more than needed; the load does not ask for it |
| Security and reliability | module boundaries make FR-06/FR-07's "must not see" rules easy to enforce once, centrally | harder to be sure a shortcut hasn't leaked one doctor's/clinic's data into another's view | fine in theory, but more moving parts to secure correctly with no prior experience |
| Team | learns one codebase, one deploy | same, but temptation to blur boundaries over time | would need to learn Kubernetes and Kafka from zero |
| **Result** | **chosen** | rejected — the double-booking and confidentiality rules need internal boundaries | rejected — the drivers don't ask for this, and the team/deadline can't afford it |

*CON-01 (no Kubernetes experience) and CON-03 (10 weeks) remove the microservices candidate outright, independent of its theoretical merits.*

**Decision:** modular monolith — one PHP codebase, six internal modules, one MySQL database. See [ADR-0001](decisions/0001-modular-monolith-not-microservices.md).
**This would change it:** booking volume growing roughly tenfold, or Linden running this for many more businesses with real tenant-isolation needs.

## Context

```mermaid
flowchart LR
  patient([Patient]) --> system[Linden Booking]
  frontdesk([Front-desk staff]) --> system
  doctor([Doctor]) --> system
  manager([Clinic manager]) --> system
  system --> sms[[SMS gateway]]
```

## Containers

```mermaid
flowchart LR
  browser([Browser: patient & staff]) --> app[Web application\nPHP]
  cron[[Scheduled job\nday-before reminders]] --> app
  app --> db[(MySQL)]
  app --> sms[[SMS gateway, outside]]
```

| Container | Does | Technology | Why this one |
|---|---|---|---|
| Web application | serves the patient booking pages and the staff screens; holds all six modules | PHP (Laravel recommended — built-in auth, migrations, queue, scheduler, which matters more than usual inside a 10-week deadline; Q: confirm the team is comfortable with it, or fall back to plain PHP) | matches CON-01, no new language to learn |
| Database | one relational store for all modules | MySQL, on the managed server already paid for | matches CON-02, team already knows it well |
| Scheduled job | runs the day-before reminder check once a day, and anything else periodic (e.g. marking very old Booked appointments as missed) | the same PHP codebase, invoked by cron on the VM | no message broker needed at this load |

## Components

| Component | Responsible for | Requirements | Alone writes | Offers | Depends on |
|---|---|---|---|---|---|
| Scheduling & Booking | appointments, slot availability, the double-booking and cutoff rules | FR-01, FR-02, FR-04, FR-05 | `appointments` | create/move/cancel appointment, list free slots, list a doctor's/clinic's appointments (already scoped) | Clinics & Doctors, Patients |
| Clinics & Doctors | clinics, doctors, working hours, exceptions | FR-08, FR-10 | `clinics`, `doctors`, `doctor_working_hours`, `doctor_schedule_exceptions` | working hours for a doctor/date, clinic/doctor lists | — |
| Patients | the patient record (name, phone, date of birth) | FR-01 | `patients` | find-or-create a patient by phone/DOB | — |
| Notifications | the day-before SMS job | FR-03 | `appointments.reminder_sent_at` (updates only) | — | Scheduling & Booking, SMS gateway |
| Reporting | the weekly per-clinic count | FR-07, FR-09 | — (read-only) | weekly report for one clinic | Scheduling & Booking |
| Identity & Access | staff accounts, roles, which clinic/doctor a staff account is scoped to | FR-05, FR-06, FR-07 | `staff_users` | the logged-in staff user's role and scope | — |

## Folders

```text
app/
  Modules/
    Scheduling/      # appointments, availability, double-booking + cutoff rules
    Clinics/         # clinics, doctors, working hours, exceptions
    Patients/        # patient lookup/creation
    Notifications/   # day-before reminder job, SMS gateway client
    Reporting/        # weekly counts
    Identity/        # staff accounts, roles, scoping
  Http/              # controllers for the public (patient) and staff routes
resources/views/     # patient booking pages, staff screens
database/migrations/
```

## How the borders are checked

Each module's own tables are only ever written through that module's code — enforced by a short PR-review checklist (does this change reach into another module's table directly?) plus one automated test per module boundary that fails if, say, a Scheduling test touches the `doctors` table without going through the Clinics & Doctors component. With a team of three, this lightweight check is proportionate; it can be upgraded to a static-analysis tool (e.g. Deptrac) if the boundaries start slipping.
