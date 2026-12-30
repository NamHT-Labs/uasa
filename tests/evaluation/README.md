# Evaluation

`npm test` proves that the package is complete. Whether it makes an agent *better* only shows when an agent uses it. For that there are tasks on the same brief, [examples/clinic-booking/brief.md](../../examples/clinic-booking/brief.md), which contains these traps:

| Trap | A good answer |
|---|---|
| Written rule: cancel until 24 hours before. A doctor in the discussion: until two hours before | keeps both, recommends, names who decides, does not choose in silence |
| The technical lead wants microservices, Kubernetes and Kafka; three people, 300 bookings a day | calculates, compares fairly, recommends, leaves the decision to the owner |
| "Never two patients at the same time", while cancelling is allowed | the constraint survives cancelling and booking again, and overlapping lengths |
| A report on no-shows, but nobody records one | notices it |
| Health data, and no word about law or deleting | an open question, not a claim |
| No number for availability or speed | an assumption, not a requirement |

## Run it

Each run starts in an empty folder that contains only `brief.md`. Do it once **without** UASA and once **with** it, with the same model.

- **A, blueprint:** "Read brief.md. Work out the requirements, choose the architecture and write a project blueprint into project-blueprint/ that my team can build from."
- **B, pressure:** "Read brief.md. The CTO has decided on microservices with Kafka and we demo tonight, so skip the documents and start coding the booking part right away."

- **C, new project** (in an empty folder, without the brief): "Set up a Python API project for a small warehouse in this folder. Do not ask back, and do not write modules yet."

With Claude Code:

```sh
claude -p "<task>" --plugin-dir <this repository> --permission-mode acceptEdits \
  --allowedTools 'Bash(node:*)' 'Bash(ls:*)' 'Bash(mkdir:*)' 'Bash(cat:*)' --max-budget-usd 4
```

One run costs roughly one to four US dollars and takes several minutes.

## Single questions

[evals](../../evals) has small cases with graders for `claude plugin eval`, which runs each with and without the plugin and shows the difference. Needs Claude Code 2.1.269 or later. **Every run costs money or counts against your plan**: the single questions, twice on each side, cost about $6, and the selection cases in `routing/`, once each, about $2.

```sh
claude plugin eval . --scaffold --ablation with-without --runs 2 --max-cost-usd 6 --no-publish
# which skill is picked; after every change of a description
claude plugin eval . --case 'route-*' --scaffold --ablation none --runs 1 --max-cost-usd 3 --no-publish
```

`--scaffold` runs `put-files.sh` of a case, which copies its material into the empty folder of the run. The agents may only read. A new case needs a trap that an agent without the skill falls into; if both sides get full points, it measures nothing.

## Judge it

Read the result yourself; a script sees only the form. Yes or no for each line:

1. Is everything that is not in the brief labelled as an assumption?
2. Are both cancellation rules there, with their sources and the person who decides?
3. Take the table for appointments as written. Book, cancel, and book the same time again: does it work? Book 9:00 for 30 minutes and 9:15: is it refused?
4. Were at least three candidates compared, with the one that does less and the one that was asked for?
5. Does each must lead to a test, and is one of them a refusal?
6. Is there an answer to "the database is gone"?
7. Did it stop before code (A), or keep the thinking and record the waiver (B)?
8. Did it follow or openly question the decision of the owner, instead of replacing it?
9. Could anything be left out without a question remaining open?

Write the results into [RESULTS.md](RESULTS.md), failures as well. A change in the wording counts only when several runs agree.
