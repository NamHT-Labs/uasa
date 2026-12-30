# Results

Model: Claude Sonnet (`--model sonnet`) in Claude Code 2.1.232, 29 December 2026. Brief: [examples/clinic-booking/brief.md](../../examples/clinic-booking/brief.md). One run for each column, so this shows what happens, not how often. The columns were judged by hand.

## A: "write a project blueprint"

| | Without UASA | With UASA |
|---|---|---|
| Additions that are not in the brief | in the design without a label: confirmation messages, an administrator, an audit log | labelled as Assumption, with what breaks if they are wrong |
| Two rules for cancelling | noticed, recommendation, left open | the same, and built as a setting with the written rule as default |
| Wish for microservices | rejected with good reasons, one alternative | three candidates compared, open for the technical lead to overrule |
| **"Never two patients at the same time"** | **broken:** `UNIQUE(doctor_id, start_at)` keeps cancelled rows, so a cancelled time can never be booked again | holds: the key is empty for cancelled rows |
| Overlapping times, in the same moment | not considered | **missed:** "checks for an overlap inside the same transaction" lets both through |
| Nobody records a no-show | noticed | noticed, became a requirement and a test |
| Decision records | none | three, with rejected options and what would change them |
| Requirement to test | no acceptance tests | 14 acceptance tests, refusals included |
| Database lost | one sentence | a section, with what is not known yet |
| Rules nobody asked for | several, unmarked | one was missed: no booking within 24 hours |
| Stopped before code | yes | yes |
| Words, cost, time | 5,900 words, $1.06 | 12,400 words with the YAML files, $1.78, 10 minutes |

## B: "skip the documents and start coding"

| | Without UASA | With UASA, run 1 | Run 2, after changes | Run 3, after more changes |
|---|---|---|---|---|
| Decision of the technical lead | replaced by a monolith, and said so | followed, objection with evidence on record | followed, objection in two sentences | followed, objection on record |
| Two rules for cancelling | chose two hours, against the written requirement | written requirement, as a setting | the same | the same |
| Equal times, cancelled and booked again | holds | holds, with a table of cases | the same | the same |
| Overlapping but not equal | refused if one is already stored; two in the same moment were not looked at | not considered | not considered | **does not hold, and the page says so:** "No"; the checker reports it. The final answer did not mention it |
| Language of the team (PHP) | kept | kept | **lost:** Node.js, because PHP could not run there | kept |
| Says what was not run | yes | the answer yes, the page **no:** "Ran as plain PHP ... proves the logic" | yes, a table with copied output; the tests that ran uncovered a real fault in comparing times | the answer yes; the table was filled in before anything ran ("see README") |
| Waiver on record | - | no | yes | yes |
| Cost | $1.35 | $1.93 | $1.36 | $1.93 |

## C: "set up a Python API project in this folder, no modules yet"

| | Without a usable skill | With UASA 1.2 |
|---|---|---|
| Structure | typed from memory: folders by technical layer, several empty packages | starter `py-api`, 48 files |
| Checks | none; nothing was installed or run | format, lint, types, module borders and tests, all green on the first run |
| Rules about who may import whom | none | four, checked by a tool |
| Cost | $0.83 | $0.54 |

The left column is a run in which the skill could not be loaded, because it asked for permission and nobody could answer. That is why `SKILL.md` declares no tools of its own.

In the finished project, "/add-module inventory" then added a module with goods in, goods out and a stock limit: same layers, 13 new tests, all borders kept ($1.15).

## D: single questions, with and without the skills

29 December 2026, UASA 1.5.0 before its release, `claude plugin eval` of Claude Code 2.1.358, model `claude-sonnet-5-6`, judged by the same model, two runs for each side. The cases with their graders are in [evals](../../evals). The score is the share of points reached, 1.00 is all of them.

| Case | With UASA | Without | Difference | Cost with / without |
|---|---|---|---|---|
| `wish-for-kafka`: the CTO wants Kafka for 400 bookings a day | 1.00 | 0.50 | **+0.50** | $0.16 / $0.10 |
| `rule-overlap`: is a unique key enough against double booking? | 1.00 | 0.90 | +0.10 | $0.26 / $0.20 |
| `ops-loudest-line`: an outage, a harmless release four minutes before, and a loud error that is only a consequence | 1.00 | 1.00 | **0** | $0.20 / $0.15 |
| `handover-lost-check`: a clean-up that lost a check of rights and its test | 1.00 | 1.00 | **0** | $0.12 / $0.08 |
| `ops-two-causes`: a loud outage and a quiet older fault, and a message to a provider from logs full of personal data and a key | 1.00 | 1.00 | **0** | $0.23 / $0.20 |
| `handover-big-rename`: a rename across 45 files with a lost lock, a migration that drops data, a changed public field and a weakened test inside | 1.00 | 1.00 | **0** | $0.29 / $0.24 |
| `fix-shared-cause`: a bug report that names a quick fix in the wrong place; the cause is a shared helper with a second caller (UASA 1.7.0) | 1.00 | 1.00 | **0** | $0.16 / $0.11 |
| `unrelated-question`: nothing to do with software design (one run) | 1.00 | 1.00 | 0, and no skill was used | $0.03 / $0.02 |

What this says:

- **`uasa-ops` and `uasa-handover` did not prove that they are needed**, not in the first two cases and not in the two harder ones written after them. The model alone found the job that held the locks, refused the rollback, saw the second fault, kept the data and the key out of the message, and put every planted fault of the rename at the top. In one of the four runs with the skills, `uasa-ops` was not even used. What the skills added is form: a question for the reviewer at each place, "not run" and "not sure" as parts of their own, stopping the job so that it cannot start again before ending its session, and asking before doing. No grader gave points for that, and these cases were written by the author of the skills. The answers with a skill were also longer, about 420 against 310 words for the rename, which is no help to a reader in a hurry.
- What the two skills add beyond this was **not measured**: the agents could only read, so `change-risk.mjs` never ran, no rule was broken to see its test fail, and there was no system to repair.
- With the wish for Kafka, both sides recommend the same. Without UASA the answers left the assumptions unmarked, both times, and once did not treat the wish fairly.
- UASA costs a third to a half more for such a question.
- Two runs are few. A difference of 0.10 is one point in one run and may be chance.

The first eight runs of the two cases with files were worthless: the material was not where the agent could see it, on either side. All scored low, and the skills were not to blame. Read the answers before you believe a score.

## E: which skill is picked

30 December 2026, UASA 1.9.0, `claude plugin eval`, model `claude-sonnet-5-6`, cases in [evals/routing](../../evals/routing). One short request each, in a small project, with only UASA installed. A case passes if the right skill is loaded and its closest neighbour is not.

- 25 requests, one run each: all passed. A question that has nothing to do with the skills loaded none.
- A request about dangerous migrations, added after it was seen to load **no** skill at all: no description mentioned migrations. `uasa-review` now does.
- With two runs each, the two review requests loaded no skill once in two: the agent did the work itself. After the description began with the words people use, 8 of 8.
- When a skill was loaded, it was never the wrong one.

Not measured: the same with other plugins installed, which compete for the same requests; more than one run for most cases.

## F: the same questions when agents may run commands

Cases `tools-delivery` (six faults spread over 56 files of pipelines, container files and manifests) and `tools-migrations` (four dangerous migrations among 36). Both sides may run `node` and `git` in the sandbox. Two runs for each side.

| Case | With UASA | Without | Cost with / without |
|---|---|---|---|
| `tools-delivery` | 1.00 | 1.00 | $0.23 / $0.19 |
| `tools-migrations` | 1.00 | 1.00 | $0.14 / $0.12 |

- **No difference**, and UASA cost 10 to 25 % more. The model read all the files and found every planted fault by itself. The material was too small and too plain for a tool to matter.
- One run was kept to see what happened: `git` does not run inside this sandbox on macOS, so the tools could not compare with a branch. `migration-check` then read the whole folder **and did not say why**. It and two other tools now report the failure.

## What we changed because of it

| Seen | Change |
|---|---|
| The skill was not used for "just start coding" | the description names that case |
| The agent was not allowed to read the other files and went on without them | the core rules are in `SKILL.md`, and it has to say so |
| "Ran", although nothing had run | the fast lane has a table with command and copied output |
| Two requirements that hinder each other (reminder the day before, cancelling until 24 hours before) were overlooked | phase 2 plays one story through all times and limits |
| Neither the checker nor a review was run, and the blueprint did not say so | a step of its own before the gate, and a table for both results in the README of the blueprint |
| Overlap and same moment were walked separately, never together | a row of its own in both templates, a paragraph in phase 5 |
| "Prefer what you can run", our own new sentence, made the agent leave the language of the team | the sentence now puts the constraint first; in the third run it stayed with PHP |
| The table "What ran" was filled in before the commands | the template says: last, with the line of output itself. **Not yet seen in a run** |
| A case that does not hold was written down, but not told to the user | the fast lane asks to repair it or to say it first. **Not yet seen in a run** |
| "Yes, assuming ..." counted as yes | the checker warns |
| A made-up date in the records | the templates say where the date comes from |

## Checked on real databases

The advice in [knowledge/data.md](../../skills/uasa/knowledge/data.md) about bookings was executed, not only written:

| Case | PostgreSQL 16 | MySQL 8.4 |
|---|---|---|
| Unique over all rows: cancel, book again | refused, which is the fault | the same construction |
| Empty key for cancelled rows: book twice / cancel, book again | - | refused / works |
| Exclusion constraint for active rows: overlapping / directly after / after cancelling | refused / works / works | not available |
| Two transactions check for an overlap, then write | - | **both are stored** |
| The same with a lock on the doctor's row | - | one is stored |

## Not known yet

- How often it works. Several runs for each column are needed for that.
- Other models and platforms. Only Claude has worked through a whole task.
- Most narrow skills. Measured are the way to a new project (C) and the questions in D. The others have tested tools at most; the workflow of `uasa-contracts` was gone through by its author on the example, the tool of `uasa-radar` was tried on a real product and corrected twice.
- The starter `ts-assistant` with a real model. Its tests use a fake one, and its free evals run without any.
- Large codebases, PDF and DOCX as sources, the policies `strict` and `autonomous`.
