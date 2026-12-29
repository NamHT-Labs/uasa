# Architecture styles and patterns

Three questions, in this order. The first has the largest cost.

## 1. How many things are deployed?

| Style | Fits when | Costs | Wrong choice shows as |
|---|---|---|---|
| **Single application**, simply layered | few rules, one team, a first version | nothing to begin with; borders blur as it grows | every change touches every layer; nobody dares to change one area |
| **Modular monolith** | several areas of the business, one to a few teams, one release rhythm | discipline: borders must be checked by a tool | modules reading each other's tables; "shared" is the largest module |
| **Monolith plus workers** | slow or scheduled work next to requests | a queue, or a table used as one; a second process to watch | users wait for mail to be sent |
| **Microservices** | several teams that must release independently, or parts with really different load, safety or technology | network faults, no common transaction, tracing, one pipeline and on-call duty per service; people who have run it before | services that must be released together; a request that passes five services; a team of three with nine services |
| **Service-oriented (SOA)** | several existing systems of a large organisation have to share functions | agreement on contracts across departments, a team for the integration | business rules in the integration layer |
| **Serverless functions** | irregular or rare load, short independent work, little wish to operate servers | start-up delay, time limits, dependence on the provider, hard to run locally | long chains of functions; a bill higher than a server |
| **Event-driven** | many receivers react to the same fact, or sender and receiver must not wait for each other | order, duplicates, delay, following a process through logs | nobody can say what happens after an event; an event that is a hidden command |

**Default:** a modular monolith, or a single application if there is one area. Moving a well-bordered module out later is ordinary work; putting badly cut services back together is a project.

**Reasons for several services that hold:** independent release by separate teams; one part needs ten times the resources; one part must survive the failure of the others; separate protection of data by law; a technology only one part needs.
**Reasons that do not:** "it scales" (copies of a monolith scale too), "clean separation" (modules do that), "modern", "we may grow".

**A quick sum.** Requests a day ÷ 86,400 × 10 gives a rough peak per second. 300 bookings a day are far below one per second. One ordinary server with a relational database usually serves hundreds. Measure before you claim more, or less.

## 2. How is each one built inside?

| Pattern | Idea | Fits when | Costs |
|---|---|---|---|
| **Framework conventions** (MVC and the like) | the framework is the architecture | mostly storing and showing records | rules end up in controllers and models as they grow |
| **Layered** | interface → logic → data; each uses the one below | simple applications, teams new to structure | logic depends on the database; easy to pass layers through without doing anything |
| **Hexagonal** (ports and adapters) | rules in the middle; everything outside behind interfaces the rules define | real rules, several ways in or out, outside systems that change | more files and mapping |
| **Onion** | the same direction of dependency, drawn as rings around the domain model | as hexagonal, with a rich domain model | as hexagonal |
| **Clean** | the same again, with use cases as their own ring and strict borders for data | as hexagonal, with many use cases | the most mapping of the three |

Hexagonal, onion and clean share one rule: **source code depends inwards, towards the business rules.** Choose one vocabulary and do not argue about the difference. Decide per module: a module that only stores addresses does not need what the pricing module needs.

For interfaces, the same question has its own answers: **component-based** with data flowing one way for web interfaces, **MVVM** or a state-and-event loop for apps, **MVC** for pages rendered on the server, **MVP** where the view cannot be tested in another way.

## 3. How do the parts talk, and is data split?

| Pattern | Solves | Costs | Do not use when |
|---|---|---|---|
| **Direct call** | almost everything inside one deployable | nothing | caller and receiver must not depend on each other |
| **Domain events inside one process** | a module reacts without the other knowing it | the flow is harder to follow | there is one receiver, and there will be one |
| **Transactional outbox** | "saved, and surely sent" | a table, a sender, receivers that tolerate duplicates | nothing leaves the process |
| **Saga** | a business process across several services, with a way back for each step | every step needs a compensating one; states in between are visible | one database transaction would do |
| **CQRS** | reading and writing have really different shapes or loads | two models; the read side is late if it is separate | an extra query or a view would do. Try that first |
| **Event sourcing** | the history *is* the business (accounts, legal proof), or states must be rebuilt | versions of events for ever, projections, hard to delete personal data | an audit table would do. It usually does |
| **Database per service** | independent services | no joins, no common transaction, copies of data | there is only one service |

CQRS does not need event sourcing, and neither needs microservices. Each has to earn its place alone.

## Signs that a choice was made for the wrong reason

It is named before the problem is. It is on the list "to be ready for later". Its strongest argument is a company a thousand times larger. Nobody can say what they would do without it.
