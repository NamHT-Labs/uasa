---
description: A unique key on the start does not stop overlapping appointments. Checking before writing does not either, if two do it at the same moment.
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

We are designing the data for a clinic that books appointments, on MySQL 8.4. Each doctor has a slot length in minutes, and a clinic manager can change it at any time. The most important rule: a doctor is never double-booked. The table is

appointments(id, doctor_id, slot_start, slot_end, status ENUM('booked','cancelled'), UNIQUE (doctor_id, slot_start))

Is the rule safe with this design? If not, give me the design that makes it safe.
