# Questions and problems

## The agent does not use UASA

- Did you start a **new session** after installing?
- Name the skill: `/uasa`, `/uasa:uasa` with the Claude Code plugin, `$uasa` in Codex. Newer versions of Codex do not show descriptions to the model, so naming is the sure way there.
- Is it installed? `sh install.sh` can be repeated. In Gemini CLI: `gemini skills list`. In Claude Code: `claude plugin list`.

## "The skill uasa has to be installed next to this one"

The narrow skills use the files of `uasa`. Install all of them, not a single folder.

## Claude Code asks for permission to read files

Unless you work in auto mode, it asks before a skill reads its own files. Allow it once, or for good: [adapters/claude.md](../skills/uasa/adapters/claude.md).

## It writes too much

Say "small", or "one page". For a single question use `uasa-decide`. If you only want a project, `uasa-new-project` writes no design at all.

## It asks too much, or too little

`policy: autonomous` or `strict` in [uasa.yaml](configuration.md). Steps that are hard to undo always need your yes; that cannot be switched off.

## I want to start at once

Say so. It writes one page, thinks through the rules that must not break, records that you waived the approval, and begins.

## It contradicts our technical lead

It should do so once, with numbers. The decision stays with your team: say "decided", and it follows, with the objection in the record.

## My stack has no starter

It says so, and leads to the official generator with a pattern and a way to check the borders: [stack selection](../skills/uasa/knowledge/stack-selection.md). If you start such projects often, [add a starter](../skills/uasa/starters/README.md#adding-one).

## A new project is red on its first check

- A tool is missing: the message names it.
- `rails-api` and "Ruby has a vulnerability": Brakeman is right, update Ruby.
- Otherwise a dependency has changed since the starter was made. `scaffold.mjs verify <id>` shows where. Please open an issue.

## The hooks of my new project do nothing

They are loaded when a Claude Code session starts **in the folder of the project**, after you trust it. They need Node.js. Without it, or in another agent, the CI runs the same checks.

## The hook does not let the agent finish

The checks of the project are red. After three failures in a row it lets go with a warning. The command is `onStop` in `.claude/hooks/project.json` of the project.

## Can I use it for an existing project?

Yes. To understand it: `uasa-map`. To work on it: `uasa-feature`, `uasa-stack`, `uasa-refactor`, `uasa-test`. To decide: `uasa-decide`, `uasa-change`. To judge: `uasa-review`, `uasa-radar`. Starters are for new folders only.

## The radar proposes something we already have

It looks for names and may have missed yours. `radar.mjs --facts` shows what it saw. Tell the agent; the skill removes what is not true. If the pattern is common, please open an issue.

## Too many skills for my agent

Together, descriptions and roles cost about 1,700 tokens in every session of Claude Code. `uasa` alone covers everything: install only that folder, and name what you want.

## Does it send my documents anywhere?

UASA has no server and makes no network calls. Your agent sends what it reads to its provider, as always. Creating a project downloads packages of that ecosystem.

## Is the result legally sound, secure, complete?

No tool can promise that. It names laws as open questions for somebody qualified, and says what it did not check. Read the decisions, and let a person review what matters.
