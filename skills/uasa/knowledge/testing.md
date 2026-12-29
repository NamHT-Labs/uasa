# Testing

A test is worth what it would notice. Ask of each one: *which fault makes it fail?*

| Kind | Proves | Where to use it | Not for |
|---|---|---|---|
| **Unit** | rules, calculations, limits | the domain; many, fast, without mocks if possible | proving that parts fit together |
| **Integration** | queries, constraints, transactions, adapters | against the *same* database as in production, in a container | every combination of a rule |
| **API** | status, errors, rights, the form of answers | every endpoint: success, refusal, wrong person | rules already tested below |
| **Contract** | provider and caller mean the same | between separately released parts | parts that are released together |
| **End to end** | the few ways that must never break | three to ten journeys | details |
| **Performance** | the numbers in the requirements | realistic data, before release and after big changes | requirements without numbers |
| **Security** | access per object, limits, known faults | rights with a second user in every build; scans; a specialist when the risk is high | "we have a scanner" |
| **Regression** | a fault does not come back | one test for each fault that was found | - |

How many of which kind depends on where the difficulty is. Many rules: units. Mostly storing and showing: integration and API.

## Critical rules

For each: the normal case, exactly at the limit, just beyond it, undone and repeated, and **at the same moment**. For the last one, start two real transactions or requests against the real database, let them collide, and look at the result. Repeat it many times. A mock cannot show this fault, and neither can a different database.

## Good tests

- Named after the behaviour: "refuses to cancel 23 hours before".
- Fixed time, given from outside. No waiting, no dependence on order.
- Built on what the user or caller sees, so that the inside may change.
- Seen failing once. A test that was never red proves nothing.
- Data created by the test itself.

## Acceptance tests

Given / when / then, in the words of the business, with an identifier in `traceability.yaml`. Each must has one that is a refusal: what must *not* happen is usually the reason for the requirement.

## What not to measure

Coverage shows what is not tested, never what is tested well. As a target it produces tests without a claim.

## With language models in the product

Results vary: collect real examples with the expected quality, judge many at once against fixed criteria, compare with the last version, and look at the failures yourself. The code around the model is tested as usual.
