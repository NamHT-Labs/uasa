# ADR-0003: Make the patient cancellation/reschedule cutoff a setting, not a fixed number

- Status: proposed
- Date: 2026-12-29
- Decides: Hanna, with Dr. Osei's clinical input — see Q-01 in requirements.md
- Requirements: FR-04

## Context

The written requirement says patients can cancel or move an appointment online "up to 24 hours before it starts." In the same kick-off, Dr. Osei argued patients "often feel better on the day itself" and should be able to cancel for free until two hours before, "otherwise they just do not come" — i.e. a 24-hour rule may push some patients from a free cancellation into a silent no-show, working against the "fewer no-shows" goal (FR-04's own reason for existing).

## Options

### A fixed 24-hour cutoff

Exactly what is written. **For:** no ambiguity, matches the quoted requirement exactly. **Against:** ignores Dr. Osei's point entirely; if he is right, it could make no-shows worse, not better, for same-day regretters.

### A fixed 2-hour cutoff

Exactly what Dr. Osei suggested. **For:** gives patients the most room to cancel instead of no-showing. **Against:** gives the clinic very little notice to fill a freed slot, which may itself increase empty slots rather than reduce no-shows; it also overrides the written requirement without anyone having actually decided that.

### A per-clinic setting, defaulting to 24 hours

Store the cutoff as a number the clinic manager (or Hanna) can change, rather than a constant in the code. Ship with 24 hours as the default, since that is the written requirement, until Q-01 is answered. **For:** the decision stays with the people who asked the question, and it costs nothing in code to try 24, then 2, then something else, once there is real data from the pilot clinic. **Against:** one more setting to explain to whoever administers the system.

## Decision

Make the cutoff a setting, defaulting to 24 hours, because the two statements genuinely conflict and the cheap way to let either answer (or a revised one) win is a setting rather than a constant — see operating principle 2.

## Consequences

- Easier: the pilot clinic can try 24 hours, watch the no-show rate for a few weeks, and change it to test Dr. Osei's theory, without a deployment.
- Harder: slightly more to explain in the clinic manager's working-hours/settings screen.
- Accepted risk: until Q-01 is answered, the system runs on a default (24 hours) that one of the two people in the room explicitly argued against.

## What would change this

Real no-show data from the pilot clinic after a few weeks on the 24-hour default, which is exactly what this setting is designed to let Hanna act on without our involvement.
