# Phase 8: Verification and reviews

**Goal:** find what is wrong before users do.
**Write:** `reports/<date>-<kind>.md` ([template](../templates/review-report.md)). For a quick review, answer in the chat.

Run the project's own checks first and quote the result. Then take the reviews that were asked for; for a milestone, all that apply. Order them by what would hurt most.

## Architecture

If there is a blueprint, begin with [drift.md](drift.md). If there is none, begin with a map: [mapping.md](mapping.md).

- Does each component still do what `architecture.md` says, and only that? Compare the real imports and table writes, not the folder names.
- Do dependencies point the right way, without circles? Does anybody write another component's data?
- Which decisions no longer match the code? Which changed without a record?
- What is there without a requirement?

## Requirements

- Follow each must from `traceability.yaml` to a test that **ran**. Break the rule for a moment, in a copy of the project or with the user's yes: does the test notice?
- Repeat the case walk of the critical rules against the code and the real schema.

## Security

- For each entry point: who may, and is it checked on the server for *this* object, not only for this role?
- Input: size, type, and use in queries, commands, paths, HTML and URLs.
- Secrets in code, logs, history or answers. Dependencies with known faults.
- Limits against guessing and flooding. What does an error tell a stranger?
- Baseline: [governance/security-baseline.md](../governance/security-baseline.md).

## Performance

Measure first: the slowest requests, the number of queries for one page, the size of answers, growth with ten times the data. Compare with the numbers in the requirements. Without a measurement it is a suspicion; write it as one.

For load: find where it breaks, in a copy, with a slow rise and a sudden jump, and see that it recovers. For web pages, [the three vitals](https://web.dev/articles/vitals) at the 75th percentile: largest paint under 2.5 s, reaction under 200 ms, layout shift under 0.1.

## Accessibility

For anything people see: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA unless somebody decides otherwise. An automatic check finds part of it; go through the main way with the keyboard alone.

## Code

- Wrong results: limits, empty input, errors that disappear, two at the same time, retries.
- Rules in the wrong place. Names that lie. Abstractions with one user. Tests that cannot fail.
- Standards: [governance/coding-standards.md](../governance/coding-standards.md), below the project's own rules.

## The report

Each finding: what is wrong, where (`file:line`), the concrete case in which it goes wrong, how bad, and a fix. Try to refute each one before you write it down. Leave taste out. State what you did not look at.

A review ends with one of three verdicts: **ready**, **ready after these fixes**, **not ready**. Nothing found is a valid result, if you say what you checked.
