# Adding a feature to existing code

If something is broken rather than missing: [fix.md](fix.md).

**Goal:** it works, and it looks as if it had always been there.
**For large features** (several modules, new data with rules, several weeks): a blueprint for that part first, [02-requirements.md](02-requirements.md) to [06-planning.md](06-planning.md).

## 1. What exactly?

One sentence: who can do what afterwards, and why. Then the edges, from the request or by asking *once*: who may not? What if it is empty, too much, twice, at the same moment? What is not part of it? Write acceptance tests in the form given, when, then, among them one refusal.

## 2. How does this project do such things?

Find the **most similar existing feature** and follow it through all layers: route or screen, rule, data, errors, texts, tests, documentation. That is your pattern, even if you would do it differently. Read the project's instructions, its decisions, and `docs/ARCHITECTURE.md`.

Search for what already exists before writing anything: a helper, a component, a validation. If the closest example is bad, say so and ask; do not start a second style on your own.

## 3. Where does it belong?

Name each file you will add or change, and what for. If it fits nowhere, or needs an exception from a border, the design has a gap: stop and show it. Does anything become public that others will rely on: an address, an event, a column? Then [api.md](../knowledge/api.md) and [data.md](../knowledge/data.md) apply.

For a small feature that is a thought; for a larger one show the list before you write.

## 4. Build one thin slice

From the outside to the data and back, for the simplest case, with its test. Then case by case: refusals, limits, the same moment. For each: a test that is red for the right reason, the least code, green.

- Changes to data so that the old version still runs: add first, remove later.
- Texts, access rights, records of who did what, and settings belong to the feature, not to "later".
- If it is risky or unfinished, put it behind a switch with an end date.
- Nothing the feature does not need. Other faults you see go on a list.

## 5. Finish

1. All checks of the project, output quoted.
2. Use it once like a user: in the browser, on the command line, with a real request.
3. Read your own difference from top to bottom. Remove what is not needed.
4. Documentation, change log and example settings, if the project has them.
5. With a blueprint: requirement, tests and `places` in `traceability.yaml`.

**Report:** what works now, how to try it, the tests, what you assumed, what you saw and left alone.
