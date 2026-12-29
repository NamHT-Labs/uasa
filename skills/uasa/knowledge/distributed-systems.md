# Distributed systems

As soon as two processes talk, these are facts and not exceptions: messages are late, lost, doubled or out of order; the other side is slow, which is worse than down; clocks differ; one half is updated before the other.

## For every call across a network

| Question | Usual answer |
|---|---|
| How long do I wait? | a timeout on every call, shorter than that of my own caller |
| Do I try again? | only if repeating is safe; a few times, with growing and random pauses; not on 4xx |
| What if it stays down? | a circuit breaker stops asking for a while; the user sees something useful: an older value, "we will send it later" |
| Did it arrive or not? | after a timeout you do not know. Repeat with the same key, or ask for the state |
| Can it drown me? | limited queues, limited parallel calls, refuse early |

## Consistency

- Inside one database: use transactions, and be glad.
- Between systems, there is no common transaction. Choose per rule: must it be right *now*, or *soon*? Ask what the business does today when it goes wrong. Often there is already a phone call for that.
- **Soon** needs: an outbox to send, an idempotent receiver, an alarm when it takes too long, and a comparison of both sides now and then.
- When the network is divided, you have to choose between answering with old data and not answering. Decide per function, not for the whole system.

## Messages

- Assume *at least once*. "Exactly once" exists only together with the receiver's own storage.
- Order holds at most within one key (one patient, one account). Design so that the rest does not matter.
- A message that fails again and again goes aside (dead letter), with an alarm and a way to send it again.
- Events state facts and carry what receivers need; their form is a contract with versions.
- **Queue or log?** A queue gives each message to one worker and forgets it: jobs. A log keeps them for several readers, who can start again from the beginning: event streams, at the price of running one. A table in the database is a perfectly good queue for some hundreds of jobs per minute.

## Time

Use the clock for people, not for order. For order use a number from one place, or versions. Scheduled work runs twice or not at all sooner or later: make it repeatable, take a lock, and check whether the last run took place.

## Before you split a system

Count what is new: networks between parts, partial failure, versions living side by side, tracing across processes, local development, data copies. Each has an owner and an hour in the week. If no requirement pays for that, do not split.
