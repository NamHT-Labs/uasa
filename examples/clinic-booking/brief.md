# Appointment booking for Linden Clinics

Notes from the kick-off, 3 March. Written by Hanna (operations).

## Background

Linden runs four outpatient clinics with 22 doctors in total. Patients book by phone. The front desks handle about 300 appointments a day and spend most of the morning on the phone. Around one patient in eight does not show up. We want patients to book online and we want fewer no-shows.

## What we need

- Patients pick a clinic, a doctor and a free time, and book without calling.
- A doctor can never have two patients at the same time. This happened twice last month with the paper calendar and must not happen again.
- Patients get a text message the day before.
- Patients can cancel or move an appointment online up to 24 hours before it starts.
- The front desk can book, move and cancel for a patient who calls, at any time.
- Doctors see their own day. They must not see the patients of other doctors.
- Clinic managers want a weekly report: bookings, cancellations and no-shows per clinic.
- Doctors' working hours are kept in a spreadsheet today. Each clinic manager updates it on Fridays.

## Notes from the discussion

- Tomas (CTO): "We should do this properly from the start: microservices on Kubernetes with Kafka, one service per domain. That is how modern systems are built, and it will scale."
- The development team is three people. They know PHP and MySQL well. Nobody has run Kubernetes.
- We already pay for a managed MySQL server and a small virtual machine.
- Dr. Osei: patients often feel better on the day itself. They should be able to cancel for free until two hours before, otherwise they just do not come.
- Online payment would be nice at some point.
- The first clinic should start in ten weeks.
- Patients enter name, phone number, date of birth and the reason for the visit.
