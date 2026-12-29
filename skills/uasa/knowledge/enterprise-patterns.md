# Enterprise patterns

| Pattern | Use it when | What it costs | Leave it out when |
|---|---|---|---|
| **Service layer / application service** | one operation has several steps, or several ways in (web, job, command) | another layer | it only passes calls on |
| **Repository** | rules should not know how data is stored, or tests need a store in memory | mapping; queries for reports do not fit well | the ORM's own interface is already that; do not wrap it one to one |
| **Unit of work** | several changes must be saved together | who begins and ends it must be clear | your ORM or a transaction already does it (almost always) |
| **Data mapper** | the shape of the business and of the tables really differ | two models, and code between them | they are the same: use active record |
| **Active record** | records with simple rules | rules and storage are tied together | there are many rules |
| **Specification** | the same condition is needed for checking, for queries and for explaining | a small language of its own | the condition is used once |
| **Domain event** | something happened that others care about | the flow is less visible | one receiver in the same module |
| **Transactional outbox** | a change in the database *and* a message must both happen, or neither | a table, a sender, duplicates | nothing leaves the process |
| **Inbox / idempotent receiver** | messages may arrive twice (they do) | storing the identifiers that were handled | the operation is naturally repeatable |
| **Saga** | a process across several services | a compensating step for each step, visible states in between, a place that watches | one transaction is possible |
| **Process manager** | the process has many paths, deadlines and people | it knows a lot; keep decisions of the areas out of it | three steps in a row |
| **Anti-corruption layer** | an old or foreign system has a model you do not want | translating | you own both sides |
| **Strangler** | an old system is replaced piece by piece | two systems for a while | it is small enough for one weekend |
| **Feature flag** | release and activation should be separate | each flag doubles the cases; needs an end date | as a permanent setting |
| **Dependency injection** | parts must be exchangeable, at least in tests | a container is not needed; constructor parameters are enough | - |

## The outbox in five lines

1. In one transaction: change the business data, and add a row to `outbox`.
2. A worker reads unsent rows in order, sends them, and marks them.
3. It may die between sending and marking, so messages can come twice.
4. The receiver stores the identifier with its own change, and ignores repeats.
5. Old rows are deleted, and an alarm sounds when the oldest unsent row is too old.

The same works for text messages and mail, without any message broker.

## Orchestration or choreography?

One part directs the steps (**orchestration**): the process can be read in one place, and that place depends on all. Each part reacts to events (**choreography**): no centre, but nobody sees the whole. More than about three steps, or any deadline: direct them.
