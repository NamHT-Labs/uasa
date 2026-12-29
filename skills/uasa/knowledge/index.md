# Knowledge index

Read only what the question needs. These files hold what helps to decide: when something fits, what it costs, and how you notice that it was the wrong choice. They name no products where a kind of tool is enough.

| Question | File |
|---|---|
| Which language, which starter, or none at all? | [stack-selection.md](stack-selection.md) |
| Which folders, and where do DTO, entity, validator or util go? | [structure-backend.md](structure-backend.md), [structure-frontend.md](structure-frontend.md) |
| One deployable or many? What inside? Events, CQRS, serverless? | [architecture-styles.md](architecture-styles.md) |
| Is this principle being applied or only quoted? | [principles.md](principles.md) |
| How to build with a language model? | [workflows/ai-features.md](../workflows/ai-features.md) |
| Which design pattern solves this problem in the code? | [design-patterns.md](design-patterns.md) |
| Repository, unit of work, saga, outbox, specification? | [enterprise-patterns.md](enterprise-patterns.md) |
| Where are the borders? Entity, aggregate, domain event? | [ddd.md](ddd.md) |
| Which store, which constraint, how to migrate? | [data.md](data.md) |
| How should an API behave? | [api.md](api.md) |
| What goes wrong between machines? | [distributed-systems.md](distributed-systems.md) |
| Threats, access, sensitive data | [security.md](security.md) |
| Personal data: what a design has to answer | [privacy.md](privacy.md) |
| What to test where? | [testing.md](testing.md) |
| Delivery, scaling, watching, recovery | [operations.md](operations.md) |
| Pipelines, containers, infrastructure as code | [workflows/devops.md](../workflows/devops.md) |
| Objectives, error budgets, alerts, toil | [workflows/sre.md](../workflows/sre.md) |

## Four kinds of things that are often mixed up

| Kind | Answers | Examples | Size |
|---|---|---|---|
| **Architecture style** | What is the overall shape? How is it divided, deployed and connected? | layered, modular monolith, microservices, SOA, event-driven, serverless | the whole system |
| **Architecture pattern** | How do I solve one structural problem inside that shape? | clean, hexagonal, onion, CQRS, event sourcing, saga, outbox | a component, or the link between several |
| **Design pattern** | How do these few objects work together? | strategy, adapter, repository, specification | some classes or functions |
| **Principle** | Is this good? | SOLID, KISS, low coupling | everywhere; it judges and builds nothing |

So "microservices or hexagonal?" is not a choice: a microservice can be hexagonal inside. "We use SOLID" is not an architecture. When somebody compares things from different rows, find out first which question they want answered.
