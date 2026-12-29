# Engineering principles

Principles help to judge a design. They pull against each other; naming one ends no discussion. The useful question is always: *what gets cheaper, and what gets more expensive?*

| Principle | What it asks | Applied too far |
|---|---|---|
| **Single responsibility** | one reason to change: one person or department asks for changes here | a class per method; the thread is lost |
| **Open/closed** | new cases are added without editing the old ones, *where cases really keep coming* | extension points nobody uses |
| **Liskov substitution** | whatever works with the general type works with each special one, without a surprise | - (breaking it is always a fault) |
| **Interface segregation** | callers see only what they use | ten interfaces with one method and one user |
| **Dependency inversion** | rules do not depend on details; details depend on an interface the rules own | an interface for every class |
| **DRY** | each piece of *knowledge* has one place | code that only looks alike is merged, and then needs switches |
| **KISS** | the simplest thing that meets today's requirements | simple for the author, a riddle for everybody else |
| **YAGNI** | build it when it is needed | an expensive decision (identifiers, time zones, tenants) is left out although it is known |
| **Separation of concerns** | things that change for different reasons are apart | six files for one form field |
| **High cohesion, low coupling** | what changes together lies together; the rest knows little of each other | everything talks through events, so that nobody sees the coupling |
| **Composition over inheritance** | build from parts; inherit only for "is really a kind of" | small wrappers around wrappers |
| **Explicit over implicit** | what happens can be read | endless configuration |

## Tests for daily use

- **Coupling:** take the last five changes. How many modules did each touch?
- **DRY:** if this rule changes, must both places change *always*? Only then is it the same knowledge.
- **Abstraction:** are there two real users today? One user and a feeling is not enough. Exceptions: a border to an outside system, and what tests need.
- **YAGNI against foresight:** what does it cost to add this later? If it is about the same, wait. If it means converting all data, decide now.

## Security by design

- **Secure by default:** without any setting it is closed. Access is granted, not removed.
- **Least privilege:** each person, service and key can do its own work and no more, for as long as needed.
- **Defence in depth:** no single check stands alone; the database also refuses what the interface already did.
- **Fail closed:** if the check itself breaks, the answer is no.
- **Fail fast:** a wrong setting stops the start, not the hundredth request.

## For services

**Idempotent:** doing it twice has the effect of doing it once. **Backward compatible:** old callers keep working. **Twelve-factor**, as far as it helps: settings from the environment, no state in the process, logs as a stream, the same build in every environment.
