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
- The sixteen narrow skills, except the way to a new project. Their tools have tests; the workflow of `uasa-contracts` was gone through by its author on the example, the tool of `uasa-radar` was tried on a real product and corrected twice. No fresh agent has used them yet.
- Large codebases, PDF and DOCX as sources, the policies `strict` and `autonomous`.
