# Changelog

Versions follow [Semantic Versioning](https://semver.org).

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

- Runs with real agents for the eight new skills.
- `--code` compares tables and routes as well, not only tests, identifiers and modules.
- **2.0:** search in the knowledge base, work of several agents at the same time, comparison of architecture over time.
