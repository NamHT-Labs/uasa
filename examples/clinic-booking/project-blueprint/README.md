# Linden Clinics appointment booking: blueprint

**State:** waiting for approval (G3). 2026-12-29.

We will build a web page where patients at Linden's four clinics pick a clinic, a doctor and a free time, and book themselves — instead of calling the front desk. The same system replaces the paper calendar for front-desk staff, so a doctor can never be double-booked again, and it texts patients the day before so fewer of them simply forget to come. Clinic managers get a weekly count of bookings, cancellations and no-shows for their own clinic.

## Please decide

| | Question | We recommend | If nobody decides |
|---|---|---|---|
| 1 | Build a modular monolith (PHP + MySQL, on infrastructure already paid for) instead of microservices on Kubernetes and Kafka? ([ADR-0001](decisions/0001-modular-monolith-not-microservices.md), Q-02) | yes — the team, the deadline and the real load all point the same way | we build the modular monolith and keep module boundaries clean, so parts could still be split out later if it's ever genuinely needed |
| 2 | Patient cancellation/reschedule cutoff: 24 hours (as written) or 2 hours (as Dr. Osei argued in the kick-off)? ([ADR-0003](decisions/0003-configurable-cancellation-cutoff.md), Q-01) | make it a setting, default 24h. One thing speaks for two hours: the reminder goes out the day before, so with 24 hours most patients can no longer cancel online when it reaches them | ship with the 24-hour default |
| 3 | Which SMS provider and budget, for the day-before reminder? (Q-03) | any pay-as-you-go provider with good local delivery | the reminder job is built but sending stays switched off (logged only) until approved — the 10-week date does not slip either way |
| 4 | Is each doctor tied to exactly one clinic? (Q-04) | yes, for v1 — fits the 22-doctors-in-4-clinics ratio given | we build it that way |
| 5 | Does "reason for visit" count as health data needing extra legal safeguards here? (Q-05) | treat it as sensitive regardless of the legal answer | we apply the stricter handling anyway, so the answer can't make things worse later |

Three more open questions are tracked in [requirements.md](requirements.md) (Q-06, Q-07, Q-08) but don't block the start of work.

## Main decisions

| Decision | Because | It costs us |
|---|---|---|
| [Modular monolith, not microservices](decisions/0001-modular-monolith-not-microservices.md) | 3 PHP/MySQL developers, infra already paid for, 10-week deadline, and the real load is small | if Linden ever needs to scale one part far ahead of the rest, that part may need to be pulled out later |
| [Patients identified by reference + phone/DOB, no account](decisions/0002-patients-identified-without-accounts.md) | nothing in the brief asks for patient accounts, and building one costs real time we don't have | a patient can't see "all my appointments" without calling the front desk |
| [Cancellation cutoff as a setting](decisions/0003-configurable-cancellation-cutoff.md) | Hanna's 24 hours and Dr. Osei's 2 hours genuinely conflict | one more setting to explain to whoever administers the system |

## What we added

*Not in the sources. Strike out what you don't want.*

- An admin/operations role that can create and maintain clinics and doctors (FR-10).
- Staff can mark an appointment as no-show so it's counted in the report (FR-09).
- A booking reference + phone/DOB check instead of patient accounts (ADR-0002).
- Laravel as the specific PHP framework (not just "PHP") — recommended for its built-in login, migrations, and scheduler, which matter inside a 10-week deadline; please confirm the team is comfortable with it, or we fall back to plain PHP.
- A 24-months-after-last-visit retention assumption for patient data, pending Q-05/Q-06.
- One clinic per doctor and one clinic per staff account (Q-04, Q-07), until told otherwise.

## When

| Milestone | You can then | Week |
|---|---|---|
| M1 | run one clinic's booking by hand on the new system instead of the paper calendar | 3 |
| M2 | let patients book, change and get reminded themselves | 6 |
| M3 | see the weekly report, and the pilot clinic has tried the whole thing for a week | 9 |
| M4 | go live at the first clinic | 10 |

## Documents

- [requirements.md](requirements.md) — what Linden actually asked for, the contradiction between Hanna and Dr. Osei, and every open question. Start here if you weren't at the kick-off.
- [domain.md](domain.md) — the words this business uses, the appointment's life cycle, and the rules that must never fail.
- [architecture.md](architecture.md) — why a modular monolith, not microservices; the modules and how they fit together.
- [decisions/](decisions/) — the three ADRs above, with the evidence behind each.
- [data.md](data.md) — the tables, and a walk through every tricky case of the double-booking rule against the actual database design, not just the intention.
- [api.md](api.md) — every endpoint, who may call it, and what happens when something goes wrong or is retried.
- [security.md](security.md) — who may do what, the threats considered, and what's deliberately deferred (two-factor login for admins).
- [plan.md](plan.md) — the four milestones, their tasks, and what happens if an open question isn't answered in time.
- [testing.md](testing.md) — the acceptance tests, including the concurrency test for the one rule that must never fail.

## How this was checked

| Check | Result |
|---|---|
| `check-blueprint.mjs` | "The parts fit together. Whether the design is good is for a reviewer to say." |
| Review against the sources | by another agent than the author: [report](reports/2026-12-29-blueprint.md), nine faults found, eight fixed, one is now part of question 2 for Hanna |
| Not checked | nobody at Linden has read it; nothing of it has been built; no lawyer has looked at Q-05 |
