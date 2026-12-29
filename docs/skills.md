# The skills

One skill holds the method, eight are short entries for one kind of task. All need the skill `uasa` next to them; the installers take care of that.

Agents choose by themselves. To name one: `/uasa-review` in most agents, `/uasa:uasa-review` with the Claude Code plugin, `$uasa` and a choice from the list in Codex.

| I have ... | and want ... | Skill |
|---|---|---|
| a brief or an idea | a design and a plan | [uasa](#uasa) |
| a stack, or not even that | a project that runs | [uasa-new-project](#uasa-new-project) |
| one technical question | an answer that holds | [uasa-decide](#uasa-decide) |
| an approved design | schema and API as files | [uasa-contracts](#uasa-contracts) |
| an approved design | code | [uasa-build](#uasa-build) |
| code or a design | to know what is wrong with it | [uasa-review](#uasa-review) |
| code and its design | to know whether they still agree | [uasa-drift](#uasa-drift) |
| a new wish for something existing | to know what it costs | [uasa-change](#uasa-change) |
| code nobody can explain | to understand it | [uasa-map](#uasa-map) |

## uasa

**Designs software from a brief**, in six phases: sources, requirements, domain, architecture, system design, plan. Then it stops for your approval.

- Say: "Write a blueprint for this.", "What is missing in this brief?", "Plan the first version."
- Leaves behind: `project-blueprint/`, or one page for small projects.
- In a hurry: with "just start coding" it writes one page instead of a folder, thinks through the critical rules, records that you waived the approval, and builds.
- Covers everything the other skills do, if only this one is installed.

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
