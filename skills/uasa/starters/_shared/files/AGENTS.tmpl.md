# {{nameTitle}}: rules for AI agents and people

{{description}}

Stack: {{stack}}. Pattern: **{{pattern}}**.

This file is the single source of rules. `CLAUDE.md` and `GEMINI.md` only point here.

{{> blueprint}}

## Commands

| Purpose | Command |
|---|---|
{{commandTable}}

`check` is the definition of done: run it before saying that work is finished, and quote its result.

## Before you add or move a file

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). It says which layer owns what and shows where each kind of code goes.
The import rules in it are enforced by `arch`. If a rule blocks you, the code is in the wrong place: move the code, never the rule.
Changing a rule is a decision for the owner of the project and needs a record in [{{decisions}}]({{decisions}}).

{{> rules}}

## Working agreements

- Smallest change that solves the task. No refactoring of code the task does not touch.
- A new rule of the business gets a test that fails without it.
- No new dependency without saying why the standard library or an installed one is not enough.
- Secrets live in the environment. `.env` is never read, edited or committed; new variables go into `.env.example`.
