# Changelog

Versions follow [Semantic Versioning](https://semver.org).

## 1.10.0

**The gate before code is now enforced.** In the Claude Code plugin a `PreToolUse` hook denies code while gate G3 of a blueprint is closed, and asks the user before the gate opens, so that an agent cannot approve its own design. It is a guard, not a sandbox: a program the agent runs can still write files. Needs Node.js 22.

Faults found by review agents over the whole source, each reproduced first:

- **Tools.** `diagram` wrote through a link out of the project. `change-risk` saw nothing in folders named like build output and skipped new links. `migration-check` missed statements behind a comment, a backslash or a name in other letters, and passed several destructive ones. `hotspots` and `radar` read through links without end. `delivery-check` and `check-blueprint` passed things they should report, and crashed on three inputs. A starter name with `../` ran commands from any folder.
- **Mobile.** `radar` and `check-blueprint --code` know the tests of iOS, Android, Flutter, Detox and Maestro; `uasa-e2e` says how a mobile app is walked.
- **Method.** A waiver for one piece no longer reads as a waiver for all; every release is gate G5; the roles of the plugin find their files.
- **Tests.** `npm run coverage` holds every file of code, the hooks of new projects included, to 90 % of lines, branches and functions, and CI runs it.
- **Starters.** Errors of outside libraries no longer reach the client, completing twice at the same moment is refused, more architecture rules really fail, and the web starters have a browser test with an accessibility check.

## 1.9.1

Measured: which skill is picked, and two questions with commands allowed ([results](tests/evaluation/RESULTS.md#e-which-skill-is-picked)).

- A question about dangerous migrations loaded no skill. `uasa-review` covers it and runs `migration-check`; its description begins with the words people use.
- Where `git` itself does not run, `migration-check`, `change-risk` and `hotspots` say so, instead of treating the repository as a plain folder.
- 26 cases in `evals/routing`, to run after every change of a description.

## 1.9.0

Faults found by four agents that reviewed and researched the package, each one reproduced by a test first.

- Tools that gave wrong results: `check-blueprint --code` took a folder `features/` for tests; `change-risk` skipped `build/` and `vendor/` entirely, missed several kinds of queries, keys and commands, and blamed a branch for others' work in a shallow clone; `delivery-check` had false alarms and misses in workflows, container files and manifests; `slo` could let a ticket fire while the objective was met; a split Git index made a committed `.env` invisible.
- Skills that contradicted each other: `autonomous` could never reach code, commands did not work from the folder of the project, and several descriptions claimed the same request.
- The hook at the start of a session is one command string, which Codex needs.
- New tool `migration-check.mjs`: statements in SQL migrations that lock, lose data or break the running version.
- `delivery-check` names dependencies that nothing watches and missing lock files; the starters (except Rails, which brings its own) propose updates with Dependabot.
- New knowledge: personal data (GDPR, Vietnam), checking security against ASVS and the OWASP Top 10, changing a live schema, retiring an API, load and accessibility.

## 1.8.0

Security, in all versions before this one: a project from somebody else, with its `.git` folder, could make `change-risk.mjs`, `hotspots.mjs`, `radar.mjs` and `check-blueprint.mjs --code` start a program named in its Git configuration, in its hooks or in a submodule. Git now works on a temporary copy of the repository folder with a configuration that UASA writes, so nothing of the project’s configuration or hooks is read, and the project’s index is not touched. A repository that you cloned yourself does not bring such settings; a copied or unpacked folder can.

- `uasa-devops` builds and checks the way to production, with `delivery-check.mjs` for what can be counted in workflows, container files, manifests and Terraform.
- `uasa-sre` decides how reliable a service must be, with `slo.mjs` for the error budget and the limits of its alerts. Twenty-three skills in total.
- `uasa-ops` keeps releases and outages. The instructions of the two new skills have not been measured with an agent.
- The case for `uasa-fix` has been run: the model alone did as well.

## 1.7.0

- `uasa-fix` corrects a fault: see it, find its cause, a test that is red, the smallest change, the same mistake elsewhere, and the data it left wrong. Twenty-one skills in total. A case for it is in `evals/`; it has not been run yet.

## 1.6.1

Security, in starters: a new project now listens to this machine only. Before, `java-api` and `java-api-enterprise` accepted requests from the whole network, although their example has no login, and so did the development server of `ts-web`, `ts-web-enterprise` and `ts-fullstack`. In a project you have already created, set `server.address: 127.0.0.1`, or run `next dev -H 127.0.0.1`.

## 1.6.0

- `uasa-structure` decides folders for backend, web and mobile, with what the official documents say and do not say: [backend](skills/uasa/knowledge/structure-backend.md), [frontend](skills/uasa/knowledge/structure-frontend.md). Twenty skills in total. Its instructions have not been measured with an agent yet.
- Four starters with the classic enterprise folders: `java-api-enterprise`, `ts-api-enterprise`, `py-api-enterprise`, `ts-web-enterprise`. Their import rules are checked by a tool. Fourteen starters in total.

## 1.5.3

Security, in the starter `ts-assistant`: the check for links no longer lists the letters a name may have, so that names in every script are found.

## 1.5.2

Security, in the starter `ts-assistant`:

- Tokens that a question gave back after midnight were credited to the new day and raised its limit.
- The check for links also knows addresses in other scripts, as numbers, with a backslash, and the definitions of Markdown links.

## 1.5.1

Security, found by a review of 1.5.0. If you started a project from `ts-assistant` 1.5.0, take over the first two points.

- Starter `ts-assistant`: an address in a *quote* reached the reader, although one in the answer did not. Links are now refused in both, also without `https://`, with other schemes, and with invisible signs in between.
- Starter `ts-assistant`: replies that were cut off or timed out were not counted, and many questions at the same moment could pass the limit for tokens together. The most a question can use is now reserved before the call.
- `change-risk.mjs`: a change could hide its content with `.gitattributes`, unusual line ends, very long lines, or by turning a file into a link. Now the content decides, and what was not examined is named.

## 1.5.0

The proposals of the [radar](docs/radar.md), done.

- `uasa-handover` prepares a finished change for the person who reviews it. Its tool `change-risk.mjs` ranks the files of a change by signs of risk.
- `uasa-ops` releases, watches and repairs running software, and writes up an outage. Nineteen skills in total.
- Starter `ts-mcp`: tools for assistants over the Model Context Protocol (revision 2026-07-28), with the rights of each user from their token.
- Starter `ts-assistant`: answers from your own documents with checked quotes, limits for each person, and evals. Works without a model and without cost until you name one.
- `check-blueprint.mjs --code` compares tables, columns, allowed values, calls and error codes with the design. It finds the three gaps of the example that were only found by hand before. Without `--code` it warns about rules that use a column no table has.
- `evals/`: five cases for `claude plugin eval` that measure the skills with and without UASA. Results: [RESULTS.md](tests/evaluation/RESULTS.md).
- The repository is public. Releases carry checksums and a signed statement where they were built: [how to check a copy](SECURITY.md#checking-a-copy).

## 1.4.1

Security, in the tools:

- `diagram.mjs`: a note in a sequence could carry steps that nobody checked, and text from them became part of the page. Each step now has one meaning, unknown tones are never written, and the page allows exactly its own script.
- `radar.mjs` and `scaffold.mjs` do not write through links, nor outside of the folder you name.
- `hotspots.mjs`: a line full of backslashes could keep it busy for a very long time.
- Names of files are shown as data, on one line, so that they cannot pass for instructions to an agent. The operating principles say the same about everything an agent reads.

Also: `hotspots.mjs` finds files with accents in their names.

## 1.4.0

- Eight more skills: `uasa-feature`, `uasa-stack`, `uasa-refactor`, `uasa-test`, `uasa-e2e`, `uasa-diagram`, `uasa-ai`, `uasa-radar`. Seventeen in total.
- `diagram.mjs` draws seven types of diagrams as SVG and as an interactive page, without any library.
- `hotspots.mjs` finds where change hurts, from the history of the project.
- `radar.mjs` proposes what is worth doing next, with the place in the project and a dated source. The plugin for Claude Code reminds once a month, in projects that keep a `docs/radar.md`.
- Diagrams for the example, one of each type. `SECURITY.md`. A [radar for UASA itself](docs/radar.md).
- The hint at the start of a session is now `hooks/session-start.sh`.

## 1.3.1

Security, in the projects that the starters create:

- The hook that checks each edit hands the file name over as an argument. It used to be quoted into the command text, which was safe in a POSIX shell but not in `cmd.exe`.
- `java-api` pins the SHA-512 of the Maven distribution, so the wrapper refuses a changed download.

Known, and not ours to change: the official Maven Wrapper 3.4.0 compares only the host before it sends credentials again after a redirect. It matters only if you set `MVNW_USERNAME` and `MVNW_PASSWORD` for a private repository; use HTTPS there and update the wrapper when a new version appears.

If you created a project with an earlier version, copy `.claude/hooks/*.mjs` from a new one, and the line `distributionSha512Sum` for Java.

## 1.3.0

- Eight more skills, one for each kind of task: `uasa-new-project`, `uasa-decide`, `uasa-contracts`, `uasa-build`, `uasa-review`, `uasa-drift`, `uasa-change`, `uasa-map`.
- New in the method: schema and API contracts from a blueprint, proven on a real database; mapping an existing system; comparing code and blueprint.
- `check-blueprint.mjs --code` finds promised tests that nobody wrote, modules nobody asked for, and unknown identifiers. `traceability.yaml` may name the `places` of components.
- `install.sh` for all agents, and plugin manifests for Codex, Cursor and Gemini CLI.
- Documentation in `docs/`, in Vietnamese in `docs/vi/`.
- The example has contracts, and three gaps in its design that they brought to light are closed.

The repository has a new layout: the skill `uasa` moved from the root to `skills/uasa`.

## 1.2.0

UASA and project-forge are one project now. From an approved design to code that runs:

- Eight starters: TypeScript (API, web, full stack, command line), Python, Java, Ruby on Rails and Go. Each with an example through all layers, checked module borders, and its own skills, roles and hooks.
- `tools/scaffold.mjs` lists, creates and verifies them. A project with a blueprint keeps its decisions there.
- A route for "I only want a new project", and a guide for choosing the stack.
- In Claude Code, a hint when a session starts in a folder without code. It needs no Node.js.

What was called a blueprint in project-forge is a *starter* here. `forge.mjs` is `scaffold.mjs`, `blueprint.json` is `starter.json`.

## 1.1.0

First release. It contains the planned steps 1.0 and 1.1.

- Core: operating principles with evidence labels, three execution policies, five gates, a fast lane, sizes, roles.
- Nine phases from discovery to evolution, reviews of architecture, security, performance and code included.
- Knowledge about styles, patterns, principles, domains, data, APIs, distributed systems, security, testing and operations.
- Profiles: universal, enterprise, and overlays for web, mobile, backend and AI.
- Templates for all documents, JSON schemas, and an optional checker for blueprints.
- Adapters for Claude Code, Codex, Gemini CLI, Cursor, Windsurf (Devin Desktop), Antigravity and others.

## Planned

- See [docs/radar.md](docs/radar.md): runs with real agents first.
- `--code` compares tables and routes as well, not only tests, identifiers and modules.
- **2.0:** search in the knowledge base, work of several agents at the same time, comparison of architecture over time.
