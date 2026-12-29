# Requirements: Linden Clinics appointment booking

## Goals

| Goal | How we would see it | Source |
|---|---|---|
| Patients book themselves, online | share of appointments booked online vs. by phone | "We want patients to book online" |
| Fewer no-shows | no-show rate, today about one in eight | "Around one patient in eight does not show up... we want... fewer no-shows." |
| Free up front-desk phone time | fewer of the ~300 daily calls needed to book | "front desks handle about 300 appointments a day and spend most of the morning on the phone" |
| No more double-booked doctors | zero double-booked slots | "This happened twice last month with the paper calendar and must not happen again." |

## People

| Who | Wants | Must not |
|---|---|---|
| Patient | book, cancel or move their own appointment without calling | see or change another patient's appointment |
| Front-desk staff | book, move or cancel an appointment for a patient who calls, at any time | bypass the double-booking rule |
| Doctor | see their own day's appointments | see another doctor's patients |
| Clinic manager | keep their clinic's doctors' working hours up to date; see their clinic's weekly report | see another clinic's report or working hours |
| Operations (e.g. Hanna) | set up clinics and doctors, see the business working across all four clinics | — |

## Functional requirements

| Id | Requirement | Priority | Label | Evidence |
|---|---|---|---|---|
| FR-01 | A patient picks a clinic, a doctor and a free time slot, and books without calling. | must | Confirmed | "Patients pick a clinic, a doctor and a free time, and book without calling." |
| FR-02 | A doctor can never have two booked appointments at overlapping times, under any path (patient booking, staff booking, or two requests at once). | must | Confirmed | "A doctor can never have two patients at the same time... This happened twice last month... and must not happen again." |
| FR-03 | A patient gets a text message the day before their appointment. | must | Confirmed | "Patients get a text message the day before." |
| FR-04 | A patient can cancel or move their own appointment online, no later than a cutoff before the start time. | must | Confirmed, see Contradictions | "Patients can cancel or move an appointment online up to 24 hours before it starts." |
| FR-05 | Front-desk staff can book, move or cancel an appointment for a patient who calls, at any time, not limited by the patient's cutoff. | must | Confirmed | "The front desk can book, move and cancel for a patient who calls, at any time." |
| FR-06 | A doctor can see their own day's appointments; they cannot see another doctor's patients, through any screen or call. | must | Confirmed | "Doctors see their own day. They must not see the patients of other doctors." |
| FR-07 | A clinic manager can get a weekly report of bookings, cancellations and no-shows for their clinic. | must | Confirmed | "Clinic managers want a weekly report: bookings, cancellations and no-shows per clinic." |
| FR-08 | A clinic manager can maintain each of their clinic's doctors' working hours; patients and staff can only book inside those hours. | must | Inferred | follows from "Doctors' working hours are kept in a spreadsheet today. Each clinic manager updates it on Fridays," plus FR-01 needing to know which times are free |
| FR-09 | Staff can mark a past appointment as a no-show, so it is counted in the weekly report. | should | Assumption | if wrong: no-shows would have to be inferred automatically (e.g. from a missing check-in step), which the brief does not describe |
| FR-10 | Someone (operations) can create and maintain clinics and doctors in the system. | must | Assumption | if wrong: this data is loaded once by a one-off script and never changes through a screen, which seems unlikely for a 4-clinic, 22-doctor business that will grow |

## Quality requirements

| Id | Requirement, measurable | Label | Evidence |
|---|---|---|---|
| QR-01 | Rule FR-02 holds even when two booking requests for the same doctor and slot arrive at the same instant. | Confirmed (the rule), Inferred (the concurrency case) | "must not happen again" plus the paper calendar's known failure mode |
| QR-02 | The booking system is usable during clinic opening hours on weekdays, so the front desk is not worse off than with the paper calendar. | Assumption | if wrong: the business has a harder uptime figure to give us, and we should ask for it rather than build to a guess |
| QR-03 | Patient name, phone number, date of birth and reason for visit never appear in logs, URLs or error messages shown to anyone other than an authorised member of staff. | Inferred | follows from this data being personal and health-adjacent (see security.md) |

## Constraints

| Id | Constraint | Evidence |
|---|---|---|
| CON-01 | The development team is three people, who know PHP and MySQL well; nobody has run Kubernetes. | "The development team is three people. They know PHP and MySQL well. Nobody has run Kubernetes." |
| CON-02 | A managed MySQL server and a small virtual machine are already paid for. | "We already pay for a managed MySQL server and a small virtual machine." |
| CON-03 | The first clinic must be able to use the system in ten weeks. | "The first clinic should start in ten weeks." |
| CON-04 | Four clinics, 22 doctors, about 300 appointments booked a day today. | "Linden runs four outpatient clinics with 22 doctors in total... front desks handle about 300 appointments a day." |

## Contradictions

| Statement A | Statement B | What each would mean | Recommendation | Who decides |
|---|---|---|---|---|
| "Patients can cancel or move an appointment online up to 24 hours before it starts." (Hanna, the written requirement) | "[Patients] should be able to cancel for free until two hours before, otherwise they just do not come." (Dr. Osei, in discussion) | A hits means some late-feeling-better patients will no-show instead of cancelling online, which works against the "fewer no-shows" goal. B means the system must accept changes much closer to the appointment, which gives the clinic less notice to fill the slot. | Make the cutoff a per-clinic setting, not a constant, so either number (or something in between) can be set without a code change. Build with 24 hours as the default, since that is the written requirement, until this is decided. | Hanna, with Dr. Osei's clinical input — see [ADR-0003](decisions/0003-configurable-cancellation-cutoff.md) and Q-01 below. |

## Wishes for a solution

*Technologies somebody asked for. They are candidates in architecture.md.*

| Wish | Who | The need behind it |
|---|---|---|
| "Microservices on Kubernetes, with Kafka, one service per domain... that is how modern systems are built, and it will scale." | Tomas (CTO) | A system that scales and is "built properly." The actual drivers (CON-01, CON-03, CON-04) point at a much smaller need — see [ADR-0001](decisions/0001-modular-monolith-not-microservices.md). |
| "Online payment would be nice at some point." | (kick-off discussion) | Collecting money for appointments, possibly reducing no-shows further. Not in the first version — see below. |

## Open questions

| Id | Question | Who | What waits for it | Until then |
|---|---|---|---|---|
| Q-01 | Is the cancellation/reschedule cutoff 24 hours, 2 hours, or something else? | Hanna, with Dr. Osei | FR-04 | build with a 24-hour default, configurable. Note for the decision: the reminder of FR-03 goes out the day before, so with 24 hours it reaches most patients when they can no longer cancel online |
| Q-02 | Does Tomas accept a modular monolith (PHP + MySQL, on the infrastructure already paid for) instead of microservices on Kubernetes and Kafka? | Tomas | the whole architecture, G3 | proceed with the modular monolith, as recommended in ADR-0001, and record the objection if he still wants otherwise |
| Q-03 | Which SMS provider is approved, and what budget covers the cost per message? | Hanna / whoever holds budget | FR-03 | build the reminder job, but leave sending switched off (logged only) until a provider is approved |
| Q-04 | Is every doctor tied to exactly one clinic, or can a doctor work across clinics? | Hanna | the Doctor–Clinic relationship in domain.md, FR-01, FR-06 | assume one clinic per doctor (fits the 22-doctors-in-4-clinics ratio given) |
| Q-05 | Does "reason for visit" count as health data under the law that applies to Linden, requiring extra consent or safeguards? | Hanna / legal counsel | sign-off on security.md | treat it as sensitive regardless (encrypted, restricted, short retention), so the answer cannot make things worse later |
| Q-06 | Who operates the system after go-live — on-call, backup restores, the SMS provider relationship — once the three developers are not available? | Hanna / Tomas | plan.md, the pilot launch | the three developers remain on call informally through the pilot; revisit before wider rollout |
| Q-07 | Is a front-desk, doctor or clinic-manager account scoped to one clinic, or can staff work across clinics? | Hanna | security.md roles, FR-06, FR-07 | assume one clinic per staff account for the first version |
| Q-08 | When a doctor's hours change, what happens to appointments that now lie outside them, and who tells the patients? | Hanna | FR-08 | the appointments stay; the clinic manager sees a list of them before saving and calls the patients |

## Not in the first version

- **Online payment.** Mentioned as "would be nice," not asked for now. The appointment record leaves room for a payment status to be added without reshaping it.
- **Patient accounts with a password.** Nothing in the brief asks patients to register or log in; see [ADR-0002](decisions/0002-patients-identified-without-accounts.md) for why we identify patients without one.
- **Doctors working across more than one clinic**, unless Q-04 says otherwise.
- **A waitlist or overbooking.** Not asked for, and it would complicate the one rule that must never fail (FR-02).
- **A native mobile app.** The brief describes phone calls and a front desk; a responsive web page covers patients and staff for the first version.
