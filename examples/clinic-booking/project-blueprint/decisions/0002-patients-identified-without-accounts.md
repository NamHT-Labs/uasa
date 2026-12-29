# ADR-0002: Identify patients by a booking reference and phone/date of birth, not a password account

- Status: proposed
- Date: 2026-12-29
- Decides: Hanna (operations)
- Requirements: FR-01, FR-04, CON-03

## Context

The brief asks patients to book, cancel and move appointments online (FR-01, FR-04), and never mentions patients registering or logging in. Building a full patient account system (sign-up, passwords, resets, verified email or phone) is a real amount of work that competes with the ten-week deadline (CON-03) and is not something anyone asked for.

## Options

### Booking reference + phone or date of birth

At booking time, the patient gets a long, random, unguessable booking reference (shown on screen, and in the day-before SMS). To view, cancel or move the appointment later, they provide the reference plus their phone number or date of birth as a second check. **For:** no account to build, recover or secure; matches what was actually asked for. **Against:** a patient who loses the reference and cannot recall their phone/DOB combination needs the front desk to help — acceptable, since staff can always book, move and cancel anyway (FR-05).

### Full patient accounts with a password

Patients register, log in, and see a history of their appointments. **For:** closer to a typical consumer product; opens the door to features like "my upcoming appointments" or online payment later. **Against:** sign-up, password resets and account security are a real build cost the brief does not ask for, and risk the ten-week date for a feature nobody requested.

## Decision

Identify patients by a booking reference plus a phone-or-date-of-birth check, with no password account, because it covers everything FR-01 and FR-04 ask for without the extra build cost of account management inside the ten-week window.

## Consequences

- Easier: nothing to build for sign-up, login, or password recovery; less personal-data surface to protect (no stored credentials).
- Harder: a patient cannot see a list of "all my appointments" without calling the front desk, since there's no account to list them under.
- Accepted risk: someone who has both the reference and the patient's phone/DOB (e.g. a family member) can act on the appointment. This matches what front-desk staff can already do by phone today, so it is not a new risk.

## What would change this

A later requirement for patients to see a history across visits, manage family members' appointments together, or pay online in a way that benefits from a persistent account.
