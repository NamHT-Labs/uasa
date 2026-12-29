# Operations: delivery, scaling, watching, recovery

What to decide when designing. For a release or an outage, step by step: [operate.md](../workflows/operate.md).

## Delivery

- One command builds and checks everything, the same at home and on the server.
- Every change goes through the pipeline: checks, build, a trial environment, production. The same build moves on; only settings differ.
- Small releases, often. A release can be taken back in minutes, which means that the schema fits the old *and* the new version.
- Infrastructure is described in files as soon as somebody else has to be able to set it up.

| Hosting | Fits | Price |
|---|---|---|
| One virtual machine | small systems, a short outage is acceptable | updates, backups and restarts are yours |
| Managed platform (you hand over the code or container) | most products of small teams | less freedom, more per unit |
| Functions | rare or irregular load | limits, dependence |
| Kubernetes | many services, several teams, people who look after it | a platform is a product with a team of its own |

## Scaling, in the order that usually pays

1. Measure. Usually it is a missing index, or a hundred queries instead of one.
2. Do less: smaller answers, limits, caching where old data is harmless.
3. Move slow work out of the request.
4. A larger machine. Unloved, cheap, quick.
5. Several copies behind a balancer. Needs: no state in the process.
6. Copies of the database for reading, with a delay that users can notice.
7. Splitting data or services. Last, because it cannot easily be undone.

Set limits everywhere, so that too much load is refused and does not break everything.

## Reliability

Ask first what an hour of downtime costs, and at what time of day. That gives the target; every further nine costs several times more. Then for each part: what happens when it fails? Remove single points only where that answer is not acceptable. Practise one failure.

An availability target without a measurement and without a person who is called is decoration.

## Watching

- **Logs:** structured, with an identifier that follows a request through all parts, without personal data or secrets.
- **Numbers:** rate, errors and duration for each entry point; how full the resources are; and *business* numbers: bookings per hour, unsent messages. A zero there finds faults no technical alarm sees.
- **Traces:** once a request passes through more than one process.
- **Alarms:** only for something a person has to do now, about effects and not causes, with one line on what to do. For scheduled work, sound the alarm when it did **not** run.

## Recovery

| Question | Name it |
|---|---|
| How much data may be lost? | recovery point: the time between backups |
| How long may it take? | recovery time: measured in a trial, not estimated |

Backups are automatic, encrypted, in another place and under another account, so that one stolen key does not destroy both. **Restore one** before the first release and then regularly. Deleting by mistake is more common than a burning data centre: can you bring back yesterday's state of one table?

## Costs

Estimate them once: fixed, per user, per message. Set a warning. For small systems the hours of the people who look after it are the largest item.
