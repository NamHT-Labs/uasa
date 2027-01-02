# UASA: Universal AI Software Architect

**Twenty-three skills that give a coding agent the working method of a principal software architect: design from a brief, start projects, add features and technologies, refactor, test, review, draw, release, repair, and find out what is worth doing next.**

[Tiếng Việt](README.vi.md) · [Getting started](docs/getting-started.md) · [All skills](docs/skills.md) · [Example](examples/clinic-booking/README.md) · [Changelog](CHANGELOG.md)

Works with Claude Code, Codex, Gemini CLI, Cursor, Windsurf (Devin Desktop), Antigravity, and any other agent that reads files. The method is Markdown and YAML in the open [Agent Skills](https://agentskills.io) format: no server, no database, no runtime. With Node.js 22 or later it can also check designs and create projects.

## Why

An AI writes convincing plans quickly, and that is the problem: a made-up requirement looks just like a real one, and a design fault hides behind good language. We gave the same brief to the same model with and without UASA:

| | Without | With UASA |
|---|---|---|
| "A doctor never has two patients at once" | a unique key that also counted cancelled rows, so a cancelled time could never be booked again | holds; the script that proves it on a real MySQL is in the example |
| Things the client never asked for | in the design, unmarked | labelled as assumptions, with what breaks if they are wrong |
| Requirement to test | no acceptance tests | 14, refusals included |
| "Just start coding, the CTO wants Kafka" | replaced the CTO's decision | followed it, with the objection on record |

These are single runs, and UASA missed things too. In [small cases](tests/evaluation/RESULTS.md#d-single-questions-with-and-without-the-skills), run twice on each side, it helped clearly with a decision, a little with a critical rule, and **not measurably** with an outage and a pull request. All of it, failures included: [RESULTS.md](tests/evaluation/RESULTS.md).

## How it works

<p align="center"><img src="docs/diagrams/method.svg" width="480" alt="A brief goes into the design by uasa and uasa-decide. You approve or send it back. Then come uasa-new-project, uasa-contracts and uasa-build, checked by uasa-review and uasa-drift. uasa-radar and uasa-change lead back to the design."></p>

Four rules run through everything:

1. **Every statement shows where it comes from:** confirmed with a quote, inferred, assumed, or open.
2. **Contradictions stay visible** until a person decides.
3. **The design is attacked before it is built:** each critical rule is walked through real cases, such as cancelled and done again, overlapping, at the same moment.
4. **No code without your approval,** and nothing that is hard to undo without your explicit yes.

## Install

```sh
git clone https://github.com/NamHT-Labs/uasa.git && cd uasa
```

| Agent | Command |
|---|---|
| **Claude Code** | `claude plugin marketplace add NamHT-Labs/uasa` then `claude plugin install uasa@uasa` |
| **Codex, Gemini CLI, Cursor, Windsurf, Antigravity**, all at once | `sh install.sh` |
| **One project only**, committed with it | `sh install.sh --project <folder>` |
| **Any other agent** | [adapters/generic.md](skills/uasa/adapters/generic.md) |

Start a new session afterwards. `install.sh` links the skills, never replaces anything that is not its own, and takes them away again with `--remove`. What is special about each platform: [adapters](skills/uasa/adapters/README.md). What was really tried: [COMPATIBILITY.md](tests/COMPATIBILITY.md).

## Use

Say what you need. The agent picks the skill, or you name it.

**Design**

| You say | Skill | You get |
|---|---|---|
| "Read brief.pdf and write a blueprint my team can build from." | [`uasa`](docs/skills.md#uasa) | `project-blueprint/`, waiting for your approval |
| "The CTO wants microservices. Is that right for us?" | [`uasa-decide`](docs/skills.md#uasa-decide) | a comparison with your numbers, and a decision record |
| "Turn the design into migrations and OpenAPI." | [`uasa-contracts`](docs/skills.md#uasa-contracts) | files, and the proof on a real database |
| "Draw me how a booking works." | [`uasa-diagram`](docs/skills.md#uasa-diagram) | a picture for the README and a page to explore |

**Build**

| You say | Skill | You get |
|---|---|---|
| "Which folders should we have? Where do DTOs go?" | [`uasa-structure`](docs/skills.md#uasa-structure) | the tree, where each thing goes, and a check that keeps it |
| "Start a Python API for our warehouse here." | [`uasa-new-project`](docs/skills.md#uasa-new-project) | a project whose first check is green |
| "Build milestone 1." | [`uasa-build`](docs/skills.md#uasa-build) | tested code from the blueprint, one task at a time |
| "Users should be able to export to CSV." | [`uasa-feature`](docs/skills.md#uasa-feature) | the feature, built like the ones that exist |
| "Add Postgres." "Upgrade to Next.js 16." | [`uasa-stack`](docs/skills.md#uasa-stack) | the technology in use, with a way back that was tried |
| "An assistant that answers from our manuals." | [`uasa-ai`](docs/skills.md#uasa-ai) | the smallest version that passes real examples, with limits |

**Care**

| You say | Skill | You get |
|---|---|---|
| "How does this old codebase really work?" | [`uasa-map`](docs/skills.md#uasa-map) | a map in which every line leads to a file |
| "Nobody dares to touch this file." | [`uasa-refactor`](docs/skills.md#uasa-refactor) | small safe steps, same behaviour, proven |
| "Write tests for the billing." | [`uasa-test`](docs/skills.md#uasa-test) | tests that were each seen failing once |
| "Set up CI." "Is our Dockerfile safe?" | [`uasa-devops`](docs/skills.md#uasa-devops) | findings, pipeline and container files, and what waits for your yes |
| "How reliable must this be? Our alerts are noise." | [`uasa-sre`](docs/skills.md#uasa-sre) | objectives, error budget, alerts with computed limits |
| "The daily report is missing a booking." | [`uasa-fix`](docs/skills.md#uasa-fix) | the cause, a test that was red, and the other places with the same mistake |
| "Test it like a user." | [`uasa-e2e`](docs/skills.md#uasa-e2e) | the few journeys that must never break |
| "Write the pull request, Marta has little time." | [`uasa-handover`](docs/skills.md#uasa-handover) | one page: where to look first, what is proven, what was not run |
| "Bookings fail since this morning!" "Are we ready to go live?" | [`uasa-ops`](docs/skills.md#uasa-ops) | the cause with evidence, one step at a time, and a report afterwards |
| "Review this service." | [`uasa-review`](docs/skills.md#uasa-review) | findings with a concrete case and a fix |
| "Does the code still match the blueprint?" | [`uasa-drift`](docs/skills.md#uasa-drift) | differences, and who is right |
| "What if customers may also cancel by text message?" | [`uasa-change`](docs/skills.md#uasa-change) | what it touches, and the smallest way |
| "What should we improve next? What is new?" | [`uasa-radar`](docs/skills.md#uasa-radar) | a few proposals with evidence and sources |

## What a design looks like

Small projects get one page, larger ones a folder `project-blueprint/`:

| File | Answers |
|---|---|
| `README.md` | What will be built, and what do I have to decide? |
| `requirements.md` | What is asked for, with which evidence, and what contradicts? |
| `domain.md` | What do the words mean, and which rules must never break? |
| `architecture.md`, `decisions/` | Which candidates were compared, why this one, what would change that? |
| `data.md`, `api.md` | Which constraint guards each critical rule? What do callers rely on? |
| `security.md` | Who could misuse it, and what happens when something fails? |
| `testing.md`, `plan.md` | How do we know it works, and in which order is it built? |
| `traceability.yaml`, `status.yaml` | Requirement → component → task → test, and where the work stands |

A complete one, with its review and its contracts: [examples/clinic-booking](examples/clinic-booking/README.md).

## What the pictures look like

Drawn by `diagram.mjs` from a short description, without any library, in light and dark:

<img src="examples/clinic-booking/diagrams/architecture.svg" alt="Architecture of the example: patients and staff use an application with four modules, which stores appointments in MySQL.">

More: [who may book the same time](examples/clinic-booking/diagrams/same-time.svg), [the way of a booking](examples/clinic-booking/diagrams/booking-workflow.svg), [the states of an appointment](examples/clinic-booking/diagrams/appointment-states.svg), [tables](examples/clinic-booking/diagrams/data.svg), [personal data](examples/clinic-booking/diagrams/personal-data.svg), [the plan](examples/clinic-booking/diagrams/plan.svg).

## What a new project looks like

Fourteen tested [starters](skills/uasa/starters/README.md): `ts-api`, `ts-web`, `ts-fullstack`, `ts-cli`, `py-api`, `java-api`, `rails-api`, `go-api`, and for AI `ts-mcp` (tools for assistants, with the rights of each user) and `ts-assistant` (answers from your documents, with quotes, limits and evals). With the classic enterprise folders (controller, service, repository, entity, DTO, mapper, validator, constant): `java-api-enterprise`, `ts-api-enterprise`, `py-api-enterprise`, and for the web `ts-web-enterprise`. Each new project has

- a small example through all layers, with tests, and one command that checks everything;
- `docs/ARCHITECTURE.md`: what belongs where and who may import whom, checked by a tool of that language;
- `AGENTS.md`, which `CLAUDE.md` and `GEMINI.md` point to;
- its own skills (`/add-module`, `/record-decision`, and `/add-adapter` where there are ports), roles (`architect`, `reviewer`, `test-engineer`) and hooks that protect secrets, check each edit, and run the checks before the agent says it is done.

All of it belongs to the project and keeps working without UASA.

## Settings

Everything has a default. To change something, put `uasa.yaml` into your project:

```yaml
version: 1
profile: enterprise       # universal | enterprise
overlays: [web, backend]  # web, mobile, backend, ai
policy: strict            # strict | balanced | autonomous
output: docs/blueprint
language: en
```

`strict` stops after requirements, after architecture, before code and after each milestone; `balanced`, the default, before code and after each milestone; `autonomous` only before steps that are hard to undo. More: [configuration](docs/configuration.md).

## The gate hook (Claude Code)

With the plugin, "no code before approval" is more than a sentence the agent reads. While `project-blueprint/status.yaml` exists and gate G3 is closed:

- writing or editing code is **denied**; documents and the blueprint folder stay open;
- the change that opens the gate becomes a **question to you**, so the agent cannot approve its own design;
- the plain ways round it through the shell (`>`, `tee`, `sed -i`, `cp`, `mv`, `git apply`) are denied too.

A project without a blueprint is not affected. To switch it off, set `UASA_GUARD=off` in the environment Claude Code runs in, or waive G3. It is a guard, not a sandbox: a program the agent runs can still write files. It needs Node.js 22.

## Documentation

| Read | For |
|---|---|
| [Getting started](docs/getting-started.md) | the first design and the first project, step by step |
| [Skills](docs/skills.md) | what each skill does, when it is right, what it leaves behind |
| [The method](docs/workflow.md) | phases, gates, roles, labels |
| [Configuration](docs/configuration.md) | `uasa.yaml`, `status.yaml`, `traceability.yaml`, own profiles |
| [Tools](docs/tools.md) | checker, scaffolder, diagrams, hotspots, change risk, delivery check, migration check, error budgets and radar on the command line and in CI |
| [Questions and problems](docs/faq.md) | when something does not work as expected |
| [Design](docs/DESIGN.md) | why UASA is built this way |
| [Radar](docs/radar.md) | what is proposed for UASA next, and what was turned down |
| [Security](SECURITY.md) | what the programs read, write and start, and how to check a copy |
| [AGENTS.md](AGENTS.md) | contributing |

## Repository

```text
skills/uasa/        the core: principles, workflows, knowledge, templates, starters, tools
skills/uasa-*/      twenty-two short entries into it, one for each kind of task
examples/           a brief, its blueprint, its contracts
docs/               this documentation
tests/              tests, compatibility, evaluation with real agents
evals/              cases that measure the skills with and without UASA
src/checker/        source of the blueprint checker
hooks/              for Claude Code: the gate before code, a hint in folders without code, a radar reminder
install.sh          installer for all agents
```

## Limits

- It guides an agent; it cannot force one. The checker finds missing parts, not bad ideas. Read the decisions yourself.
- Only Claude has worked through whole tasks so far, and only with `uasa` and new projects. Seven more questions were measured, five of them without a difference to the model alone. For the other skills, the tools have tests and the instructions do not yet.
- It does not replace legal advice, a penetration test, or a talk with your users.
- Starters age. `node skills/uasa/tools/scaffold.mjs verify <id>` shows whether one still works.

[MIT](LICENSE)
