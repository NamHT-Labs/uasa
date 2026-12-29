# The skills

One skill holds the method, twenty-two are short entries for one kind of task. All need the skill `uasa` next to them; the installers take care of that.

Agents choose by themselves. To name one: `/uasa-review` in most agents, `/uasa:uasa-review` with the Claude Code plugin, `$uasa` and a choice from the list in Codex.

| I have ... | and want ... | Skill |
|---|---|---|
| a brief or an idea | a design and a plan | [uasa](#uasa) |
| a stack, or not even that | a project that runs | [uasa-new-project](#uasa-new-project) |
| a question about folders | a structure and where each thing goes | [uasa-structure](#uasa-structure) |
| one technical question | an answer that holds | [uasa-decide](#uasa-decide) |
| an approved design | schema and API as files | [uasa-contracts](#uasa-contracts) |
| an approved design | code | [uasa-build](#uasa-build) |
| a finished change | that somebody can review it well and quickly | [uasa-handover](#uasa-handover) |
| code or a design | to know what is wrong with it | [uasa-review](#uasa-review) |
| code and its design | to know whether they still agree | [uasa-drift](#uasa-drift) |
| a new wish for something existing | to know what it costs | [uasa-change](#uasa-change) |
| code nobody can explain | to understand it | [uasa-map](#uasa-map) |
| an application | a new function in it | [uasa-feature](#uasa-feature) |
| a bug | it gone, for good | [uasa-fix](#uasa-fix) |
| code that has to reach users | a safe, repeatable way there | [uasa-devops](#uasa-devops) |
| a service people rely on | to know how reliable it must be | [uasa-sre](#uasa-sre) |
| an application | another database, login, version | [uasa-stack](#uasa-stack) |
| code everybody avoids | the same behaviour, easier to change | [uasa-refactor](#uasa-refactor) |
| code without a net | tests that notice something | [uasa-test](#uasa-test) |
| a running application | to know that the important ways work | [uasa-e2e](#uasa-e2e) |
| software that runs, or no longer runs | to release, watch or repair it | [uasa-ops](#uasa-ops) |
| something hard to explain | a picture | [uasa-diagram](#uasa-diagram) |
| an idea with AI, or an AI that errs | a feature one can trust | [uasa-ai](#uasa-ai) |
| a project and some time | to know what is worth doing | [uasa-radar](#uasa-radar) |

**Close neighbours.** `uasa-build` follows an approved blueprint, `uasa-feature` works without one. `uasa-decide` answers *whether*, `uasa-stack` does it. `uasa-refactor` keeps the behaviour, `uasa-change` is about a new one. `uasa-review` asks what is wrong, `uasa-drift` whether it is what was promised, `uasa-map` what it is. `uasa-handover` finds no faults for you: it shows the person who reviews where to look.

## uasa

**Designs software from a brief**, in six phases: sources, requirements, domain, architecture, system design, plan. Then it stops for your approval.

- Say: "Write a blueprint for this.", "What is missing in this brief?", "Plan the first version."
- Leaves behind: `project-blueprint/`, or one page for small projects.
- In a hurry: with "just start coding" it writes one page instead of a folder, thinks through the critical rules, records that you waived the approval, and builds.
- Covers everything the other skills do, if only this one is installed.

## uasa-structure

**Decides the folders**, for backend, web or mobile.

- Say: "Which folders should this have?", "Where do DTOs and validators go?", "Set up the enterprise structure."
- Leaves behind: the tree, a table of where each kind of thing goes and who may import whom, and how that is checked.
- An existing project keeps its habit, and a list of folders from your team comes before any recommendation. Moving files is a refactoring and needs your yes.
- What the official documents say and do not say: [backend](../skills/uasa/knowledge/structure-backend.md), [frontend](../skills/uasa/knowledge/structure-frontend.md).

## uasa-new-project

**Starts a project from a tested skeleton.** If no starter fits, it says so and leads to the official generator, with the pattern and the checks to add.

- Say: "Start a Go API here.", "Which structure should our web app have?"
- Leaves behind: a project with an example, tests, checked borders, documentation, CI, skills, roles and hooks.
- Never overwrites a file, never commits.
- Needs Node.js, and the tools of the language to run the first check.

## uasa-decide

**Answers one question and writes the record.** It looks for the need behind a wish, calculates with your numbers, and always compares doing nothing and the option somebody asked for.

- Say: "Do we need Kafka?", "Postgres or Mongo for this?", "Write an ADR for the login."
- Leaves behind: a record with status `proposed`, where your project keeps them.
- The owner decides. If they already have, their decision is written down, with the objection.

## uasa-contracts

**Turns `data.md` and `api.md` into migrations and OpenAPI, and proves the critical rules on a real, empty database**, also with two sessions at the same moment.

- Say: "Turn the design into SQL.", "Prove that two people cannot book the same slot."
- Leaves behind: migrations, contract, a script for the case walk with its output, and the gaps it found in the design.
- Needs a database of the same kind for the proof, usually in Docker. Without one it says "not run".
- See the result for the example: [case walk](../examples/clinic-booking/contracts/case-walk.output.txt).

## uasa-build

**Builds the next task or milestone** of an approved blueprint: test, code, checks, tick.

- Say: "Go on with the plan.", "Build milestone 2.", "Do T-05."
- Refuses without approval, and shows what waits for a decision.
- When the design turns out to be wrong, it stops and says so instead of building around it.

## uasa-review

**Looks for faults** in architecture, security, performance, code, or a blueprint.

- Say: "Review this pull request.", "Is this safe to release?", "Try to prove this design wrong."
- Each finding has a place, a case in which it goes wrong, and a fix. Taste is left out.
- Best done by a fresh agent. If you allow subagents, it uses one.
- Changes nothing unless you ask.

## uasa-handover

**Prepares a finished change for the person who has to answer for it.** Above all for code that an agent wrote.

- Say: "Write the pull request description.", "Prepare this for review.", "What should Marta look at first?"
- Leaves behind: one page with at most three places to look at first, the behaviour before and now, the proof from this run, what was not run, and how to take it back.
- A tool ranks the files by signs of risk, see [tools](tools.md#change-riskmjs). The agent opens each place and adds what no tool can see.
- Never approves its own work, and publishes nothing unless you ask.

## uasa-drift

**Compares code and blueprint**, first with a tool, then by reading. For each difference: is the code wrong, is the blueprint outdated, or did nobody decide?

- Say: "Was everything built that we promised?", "Are the decision records still true?"
- Needs a blueprint. The tool can run in your CI, see [tools](tools.md#in-ci).

## uasa-change

**Follows a change through the project before anybody starts**: requirements, components, decisions, tests, data, callers.

- Say: "What if patients may also cancel by text message?", "We have to delete data after two years.", "Can we replace the payment provider?"
- Leaves behind: the size of the change, steps that each work by themselves, a new record.
- Converting or deleting data always needs your explicit yes.

## uasa-map

**Describes an existing system as it is**, not as its documentation says.

- Say: "Explain this repository.", "Is the README still right?", "What is dead here?"
- Leaves behind: `docs/system-map.md` with what runs, where data is, who depends on whom, and a verdict for each claim of the documentation.
- Facts and opinions are separate. No proposals to rewrite everything.

## uasa-feature

**Adds a function to existing code so that it looks as if it had always been there.** The most similar existing feature is the pattern.

- Say: "Add an export to CSV.", "Users should be able to change their address.", "Implement this ticket."
- Leaves behind: the feature with tests, at least one of them a refusal, and a list of other things it saw and left alone.
- If it turns out to be large, it says so and proposes a blueprint for that part.

## uasa-fix

**Removes the cause of a fault, not its symptom.**

- Say: "Fix this ticket.", "The total is wrong.", "It worked before the last release."
- Leaves behind: the cause with evidence, a test that was red before the fix, the other places with the same mistake, and which data may already be wrong.
- Changes nothing it cannot explain. A quick fix named in the report is checked like any other explanation.
- An outage that users feel right now is for `uasa-ops`; wrong data is only repaired after your yes.

## uasa-stack

**Adds, replaces or upgrades a technology**: database, login, payment, queue, cache, search, observability, containers, CI, framework versions.

- Say: "Add Postgres.", "Replace our mail provider.", "Upgrade to Spring Boot 4."
- Reads the current documentation instead of relying on memory, puts an interface of your own around the product, switches the new part off to see what happens, and tries the way back.
- Production data and switching over need your yes each time.

## uasa-refactor

**Makes the next change cheaper without changing what the software does.** Begins with numbers: which files change often *and* are complicated?

- Say: "Clean up the order module.", "Where would refactoring pay off?", "This legacy code has no tests."
- First a net of tests around the present behaviour, then steps of minutes to hours, green after each.
- Behaviour that looks wrong becomes a question to you, not a silent correction.
- Without a clear order it only audits and plans. If you have your own refactoring standard, that one comes first.

## uasa-test

**Writes tests that would notice a fault**, on the lowest level that can see it: rules, database, requests, contracts, generated input.

- Say: "Write tests for the billing.", "Our tests are flaky.", "What should we test at all?"
- Every new test was red once, because the rule was broken on purpose.
- Leaves behind: a table of what is protected now, what is not, and the faults it found.

## uasa-e2e

**Uses the application like a person** and turns the three to ten most important journeys into tests that stay quiet when nothing is wrong.

- Say: "Test the checkout in the browser.", "Does it work on a phone?", "The Playwright tests fail at random."
- Goes through the journey by hand first. Never against production.

## uasa-ops

**Releases, watches and repairs software that runs.** For an outage it starts at once; for a release it asks what happens if it goes wrong.

- Say: "Production is down.", "Why is it slow since Monday?", "Are we ready to go live?", "Write up what happened yesterday."
- Leaves behind: during an outage short messages with what is seen, what is concluded and who decides; afterwards a report with the cause as a chain, the explanations that were ruled out, and few measures.
- On the live system it only reads. Every step that changes it needs the exact command, the way back and your yes.

## uasa-devops

**Builds and checks the way to production.**

- Say: "Set up CI.", "Write a Dockerfile.", "Is our pipeline safe?", "Put this infrastructure into Terraform."
- A tool counts what can be counted, see [tools](tools.md#delivery-checkmjs); the agent reads the rest.
- Writing files is free; applying, deploying, permissions, secrets and costs need your yes each time.

## uasa-sre

**Decides how reliable is enough, and alerts on that.**

- Say: "Which SLO should we have?", "We get too many alerts.", "How much downtime is 99.9 %?"
- Leaves behind: measurements, objectives (proposed until you agree), the error budget, alerts with computed limits, see [tools](tools.md#slomjs).
- For an outage that runs now, use `uasa-ops`.

## uasa-diagram

**Draws one picture for one question**: architecture, workflow, data flow, sequence, states, tables, timeline.

- Say: "Draw the architecture for the README.", "Show what happens when a payment fails.", "Turn this Mermaid into something readable."
- Leaves behind: a short description in JSON, an SVG that adapts to light and dark, and an HTML page with zoom, focus and export.
- The tool places everything itself, refuses what nobody could read, and reports overlaps. If the skill `archify` is installed, it is used for animation, video and more types.

## uasa-ai

**Builds, measures and secures features with a language model.** Real examples come before prompts, one call before an agent.

- Say: "A chatbot for our manuals.", "The summaries are sometimes wrong.", "Is our agent safe against prompt injection?", "Build an MCP server."
- Leaves behind: the examples with results, cost and time for one answer, what the model may do and what stops it.
- Looks up models and prices, never quotes them from memory. Legal duties are a question for somebody qualified.

## uasa-radar

**Looks at a project and at what has changed outside, and proposes at most seven things**, each with the place that led to it.

- Say: "What should we improve next?", "Is our project ready for coding agents?", "What is new in AI that concerns us?"
- Leaves behind: `docs/radar.md` with proposals, first steps, sources with dates, and what was looked at and turned down.
- By itself: with the Claude Code plugin, projects that have this file get a one-line reminder after 30 days. Nothing runs or is installed without you.
- The one for UASA: [radar.md](radar.md).
