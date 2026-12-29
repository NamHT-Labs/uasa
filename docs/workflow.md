# The method

What the agent does between your brief and the finished software, and where you come in.

## Phases

| | Phase | The question it answers | Leaves behind |
|---|---|---|---|
| 1 | [Discovery](../skills/uasa/workflows/01-discovery.md) | What is there to read, and how much process does this need? | `status.yaml` |
| 2 | [Requirements](../skills/uasa/workflows/02-requirements.md) | What is asked for, by whom, and what contradicts? | `requirements.md`, `traceability.yaml` |
| 3 | [Domain](../skills/uasa/workflows/03-domain.md) | What do the words mean, and which rules must never break? | `domain.md` |
| 4 | [Architecture](../skills/uasa/workflows/04-architecture.md) | What is the simplest structure that meets the requirements? | `architecture.md`, `decisions/` |
| 5 | [System design](../skills/uasa/workflows/05-system-design.md) | How are data, calls and protection built, and does it hold? | `data.md`, `api.md`, `security.md` |
| 6 | [Planning](../skills/uasa/workflows/06-planning.md) | In which order, and how do we know that it works? | `plan.md`, `testing.md`, `README.md` |
| | **Your approval** | | |
| 7 | [Implementation](../skills/uasa/workflows/07-implementation.md) | | code and tests |
| 8 | [Verification](../skills/uasa/workflows/08-verification.md) | What is wrong with it? | `reports/` |
| 9 | [Evolution](../skills/uasa/workflows/09-evolution.md) | What does a change touch? | new records |

## Size

| Size | When | You get |
|---|---|---|
| small | one or two people, some weeks, no money or sensitive data | one page |
| standard | a team, several features, or personal data | the documents above |
| full | several teams, regulated data, high cost of failure | also integrations, operations, coding standards |

The agent proposes one. "Smaller, please" is a valid answer.

## Labels

| Label | Means | What you should do |
|---|---|---|
| Confirmed | it is in your documents, word for word | nothing; the checker has compared it |
| Inferred | it follows from them | check the conclusion |
| Assumption | the agent added it | strike it out or confirm it |
| Open | only a person can answer | answer it, or name who can |

## Gates

| Gate | Before | `strict` | `balanced` | `autonomous` |
|---|---|---|---|---|
| G1 | architecture | stops | goes on | goes on |
| G2 | detailed design | stops | goes on | goes on |
| G3 | the first line of code | stops | **stops** | goes on |
| G4 | the next milestone | stops | **stops** | goes on |
| G5 | anything hard to undo | **stops** | **stops** | **stops** |

At a gate you see at most five questions, the most important first. Approval is an explicit yes, recorded with name and date. You can waive a gate; your words are recorded as well.

## The case walk

The most useful half hour of the whole method. Each rule that must never break is tried on the design as it is written:

> the same twice · undone and done again · partly overlapping · exactly at the limit · two at the same moment, equal and overlapping · failing half way · the wrong person

In the [example](../examples/clinic-booking/project-blueprint/data.md) it is the difference between a calendar that works and one in which a cancelled time can never be booked again.

## Roles

Nine [roles](../skills/uasa/core/orchestration.md) describe points of view: requirements analyst, domain, software, database, API and security architect, implementation engineer, principal reviewer, orchestrator. One agent plays them in turn. Where subagents exist and you allow them, the review goes to a fresh one, because nobody finds their own blind spots.

## Knowledge

[Short files](../skills/uasa/knowledge/index.md) on styles, patterns, principles, data, APIs, distributed systems, security, testing and operations. They say when something fits, what it costs, and how you notice that it was the wrong choice. The agent reads the ones a question needs.
