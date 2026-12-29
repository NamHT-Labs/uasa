# Phase 4: Architecture

**Goal:** a decision that follows from the requirements and that an informed person could disagree with, because everything needed to do so is on the page.
**Write:** `architecture.md` ([template](../templates/architecture.md)) and records in `decisions/` ([template](../templates/adr.md)).
**Knowledge:** [architecture-styles.md](../knowledge/architecture-styles.md) first, then what the candidates need.

## 1. Drivers

List the three to seven requirements, constraints and goals that really decide this, by identifier, with their numbers. Turn them into what a machine sees: requests per second at the peak, gigabytes per year, writes to the same row in one moment. Do the sum. It ends most discussions about scale.

## 2. Three separate questions

Styles and patterns answer different questions and are not alternatives to each other. Decide in this order:

1. **How many things are deployed?** One, one plus a worker, or several services.
2. **How is each one built inside?** Framework conventions, layers, or ports and adapters.
3. **How do the parts talk, and is data split?** Direct calls, events, outbox, CQRS, event sourcing. The answer is often "direct calls".

## 3. Candidates

For question 1, and for the others where there is a real choice, at least three candidates. Always among them:

- the one that does **less** than you would like;
- the one a stakeholder has **asked for**, described fairly, at its best.

First remove what breaks a constraint, and name the constraint. Then compare the rest:

| Criterion | Ask |
|---|---|
| Fit | which drivers does it meet, and which not? |
| Maintainability | what does a typical change touch? |
| Complexity and running cost | what must be learned, run, paid and watched, by these people? |
| Scalability | does it carry the load from step 1, with what reserve? |
| Security and reliability | what can fail, and what happens then? |
| Team | who here has run this before? |

Judge in words with evidence. Points are only a summary: weigh the criteria by the drivers *before* scoring, and never let a sum decide what the words do not support.

## 4. Decide

- Recommend one. Say in two sentences why, and in one what you give up.
- Say what would **change** the decision: a number, a second team, a new law. Then nobody has to guess later whether it still holds.
- Write one record for each decision that is expensive to reverse, usually three to seven: deployment, storage, internal structure, identity, central integrations. Rejected candidates keep their real reason.
- New records are `proposed`. They become `accepted` when the user approves them.

## 5. Components

For each: its responsibility in one sentence, the requirements it serves, the data it alone may write, what it offers to others, and what it depends on. Dependencies point towards the rules of the business and form no circle. If you cannot name the requirement, leave the component out.

The starters in [starters/](../starters/README.md) show a tested structure for common stacks. If one fits the decision, use its folders; it saves the first week. It is no argument *for* a decision.

Draw the context and the containers, as Mermaid in the document or with [diagrams.md](diagrams.md); draw components when there are more than five. Every box in a picture also exists in the text, under the same name.

**Done when** each driver is answered by the decision, and somebody who wanted a rejected candidate finds their best argument in the record. Under `strict`, stop at G2.
