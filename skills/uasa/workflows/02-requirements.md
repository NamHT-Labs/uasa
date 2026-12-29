# Phase 2: Requirements

**Goal:** a list that the client would recognise as their own, with nothing added in silence.
**Write:** `requirements.md` ([template](../templates/requirements.md)) and `traceability.yaml` ([template](../templates/traceability.yaml), [rules](../governance/traceability.md)).

## 1. Collect

Go through the sources sentence by sentence. Take out goals, problems, people, rules, limits, and wishes. Keep the exact words for every entry; the checker compares them with the source.

Separate what is said into four kinds. They are treated differently later:

- **Goal:** a change in the world ("fewer no-shows"). It decides between options.
- **Requirement:** something the system must do or be.
- **Constraint:** something already fixed (team, budget, date, existing systems).
- **Solution wish:** a technology or design somebody would like. It becomes a candidate in phase 4, not a requirement.

## 2. Write functional requirements

One behaviour each, with an identifier (`FR-01`), who, what, and the limits. Then ask of each one:

- Who may do it, and who may not?
- What happens when it is not possible?
- What does the wording leave open? ("a free time": how long is an appointment?)

Answers that are not in the source are Assumptions or Open, and they get their own line.

## 3. Write quality requirements

Go through this list and keep only what the sources support: performance, load, availability, correctness, security, privacy, recovery, maintainability, observability, accessibility, legal duties, cost.

Give each a way to measure it. If the source gives a number, use it. If the project clearly needs one and there is none, propose one as an Assumption and say what it costs to be wrong. If a quality matters and nobody mentioned it, such as the law on health data, it is an Open question, not a requirement.

## 4. Look for trouble

- **Contradictions:** compare every pair of statements about the same action, person or number. Also compare written requirements with remarks in discussions.
- **Requirements that hinder each other:** put all times, limits and amounts on one line, and play one story through all of them. ("Remind the day before" and "cancel until 24 hours before" are both fine, but the reminder comes when it is too late to cancel.)
- **Goals without requirements:** the goal is there, but nothing on the list would reach it.
- **Requirements that need data nobody enters:** a report on no-shows needs somebody to record a no-show.
- **Missing people:** who enters the data, who corrects mistakes, who gets the alarm at night?

## 5. Rank

`must`, `should`, `could`, `wont` for the first version, from the words and dates in the sources. If everything is a must, ask what would be dropped first.

**Done when** every sentence of the sources that asks for something has an entry or is listed as out of scope, every entry has a label, and every contradiction names who decides it. Under `strict`, stop at G1.
