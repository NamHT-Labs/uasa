# ADR-0001: Build one modular monolith (PHP + MySQL) instead of microservices on Kubernetes and Kafka

- Status: proposed
- Date: 2026-12-29
- Decides: Tomas (CTO) — see Q-02 in requirements.md
- Requirements: CON-01, CON-02, CON-03, CON-04, FR-02

## Context

Tomas proposed microservices on Kubernetes, with Kafka, one service per domain, "that is how modern systems are built, and it will scale." Against that: the team is three people who know PHP and MySQL well and have never run Kubernetes (CON-01); a managed MySQL server and one small VM are already paid for (CON-02); the first clinic must be live in ten weeks (CON-03); and the actual load is about 300 bookings a day across four clinics and 22 doctors (CON-04) — a few requests a minute at the busiest, not a scaling problem.

## Options

### Modular monolith on the existing infrastructure

One PHP codebase, organised into the areas named in domain.md (Scheduling & Booking, Clinics & Doctors, Patients, Notifications, Reporting, Identity & Access), one MySQL database, deployed to the VM already paid for. A scheduled command (cron) runs the day-before reminder job; no message broker. **For:** matches the team's known skills, uses infrastructure already paid for, nothing new to learn before week one. **Against:** if Linden ever needs to scale a single area independently, or run it for many more businesses, the modules would need to be pulled apart later.

### Microservices on Kubernetes and Kafka

One service per domain area, run on a Kubernetes cluster, talking through Kafka topics. **For:** each service could, in principle, scale and deploy independently; "built properly" by Tomas's standard. **Against:** nobody on the team has run Kubernetes (CON-01); learning it, plus Kafka, plus splitting a system this small into services, would very likely cost more than the ten weeks available (CON-03); it also replaces the free managed MySQL/VM setup with new infrastructure to run and pay for, for a load that does not need it.

### A single, undivided PHP script set (the other end of "doing less")

No module boundaries at all. **For:** fastest to start. **Against:** the "doctor sees only their own day" and "report stays inside one clinic" rules (domain.md) are security-sensitive; without any internal boundary, it is too easy for a shortcut to leak one doctor's or one clinic's data into another's view. Rejected for that reason, not for complexity.

## Decision

Build a modular monolith: one PHP codebase with the six areas as internal modules, one MySQL database on the server already paid for, because it fits the team's skills and the ten-week deadline without giving up the internal boundaries the security rules need.

## Consequences

- Easier: everyone can start in week one; one thing to deploy, back up and monitor; no new infrastructure cost.
- Harder: if Linden later needs to run this for many more clinics than four, or wants one area to scale far ahead of the others, some modules may need to become separate services then — not now.
- Accepted risk: Tomas's original direction is not followed. This is recorded here with its evidence for him to confirm or override at Q-02; it is his decision to make, not ours to make quietly.

## What would change this

Booking volume growing roughly tenfold (toward 3,000 appointments a day), Linden running this platform for other businesses with real tenant isolation needs, or a platform team arriving that already runs Kubernetes day to day.
