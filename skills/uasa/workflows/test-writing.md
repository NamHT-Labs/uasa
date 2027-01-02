# Tests that notice something

**Goal:** the faults that would hurt are caught before users see them, and everybody trusts a red test.
**Knowledge:** [testing.md](../knowledge/testing.md). For journeys in a browser or app: [e2e.md](e2e.md).

## 1. What would hurt?

Run the existing tests first: how many, how long, green twice in a row? Then make a list of what the code promises, from requirements, code and past faults: rules, limits, refusals, access rights, money, data that must not get lost. Rate each: how bad if it breaks, how likely, does a test notice today?

To find the places: `node <UASA home>/tools/hotspots.mjs <project>` shows files that change often, are complicated, and have no test by name.

Coverage shows what no test touches. It does not show what is tested. Do not chase the number.

## 2. The lowest level that can see it

| Promise | Level |
|---|---|
| a rule, a calculation, a limit | the function, without anything around it |
| a query, a constraint, two at the same moment | the real database in a container |
| status, error code, access of *another* user | a request to the application |
| provider and caller agree | a contract that both are checked against |
| any input of a kind (parsers, conversions, money) | properties with generated input: there and back is the same, never negative, order does not matter |
| speed at a named load | a load test, only if a requirement has a number |

## 3. Write

- Follow the tests that exist: tool, place, names, helpers.
- Name the behaviour: "refuses to cancel 23 hours before", not "test cancel 2".
- One reason to fail. Time, chance and network come from outside. No waiting for a fixed time.
- Build data in the test, with only what matters visible.
- Real objects where possible; replace only what lies outside the project. A test that repeats the code with mocks proves nothing.
- For a fault: first the test that shows it.

## 4. Prove each test

**Break the rule in the code on purpose, see the test fail with an understandable message, restore the code.** Undo it by hand, never with `git checkout`, which also takes work that was not committed. A test you never saw red may test nothing. For critical modules, a mutation testing tool does it for all lines, if one exists for the language.

Then run everything twice, and in another order if the tool can do that. A test that is sometimes red is a fault: find the cause, never repeat until green.

If you find a fault in the code, report it with its test. Do not adapt the expectation to the fault, and do not delete or weaken a test to get green.

## Report

| Promise | Test | Seen red by |
|---|---|---|

Then: what is still unprotected and why, faults found, and how long everything runs now.
