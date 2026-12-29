# Adapters

The core is the same everywhere: UASA is twenty-three [Agent Skills](https://agentskills.io) in neighbouring folders, and the six platforms are documented to load them; which were tried is in the repository, `tests/COMPATIBILITY.md`. `uasa` holds the method, the others are entries for one kind of task and need it next to them. An adapter only says how to install, how to call, and what is different.

`install.sh` in the repository puts all of them in place. The table shows where they belong; `uasa` stands for each of them.

| Platform | Personal folder | Project folder | Call it | Details |
|---|---|---|---|---|
| Claude Code | `~/.claude/skills/uasa`, or the plugin | `.claude/skills/uasa` | `/uasa` | [claude.md](claude.md) |
| Codex (CLI, app, IDE) | `~/.agents/skills/uasa` | `.agents/skills/uasa` | `$uasa` | [codex.md](codex.md) |
| Gemini CLI | `~/.agents/skills/uasa` | `.agents/skills/uasa` | by request | [gemini.md](gemini.md) |
| Cursor | `~/.agents/skills/uasa` | `.agents/skills/uasa` | `/uasa` | [cursor.md](cursor.md) |
| Windsurf, now Devin Desktop | `~/.agents/skills/uasa` | `.agents/skills/uasa` | `/uasa` | [windsurf.md](windsurf.md) |
| Antigravity | `~/.agents/skills/uasa` | `.agents/skills/uasa` | `/uasa` | [antigravity.md](antigravity.md) |
| Anything else | - | anywhere | by an instruction file | [generic.md](generic.md) |

So one installation in `~/.agents/skills` serves five platforms. Each folder keeps the name of its skill.

## What differs

| Ability | If it is there | If it is missing |
|---|---|---|
| Subagents | used for the independent review and for large reading | the same agent changes its role, and says so in the report |
| A tool to ask the user | one round of questions at a gate | questions as a list at the end of the answer, then stop |
| Plan mode | phases 1 to 6 write only documents, so leave plan mode for writing them | the gate G3 does the same job |
| Reading PDF and DOCX | the platform's own tool | the commands in [workflows/01-discovery.md](../workflows/01-discovery.md) |
| Running Node.js | the checker | the list in [governance/quality-gates.md](../governance/quality-gates.md) by hand |

Paths, formats and commands were taken from the documentation of the platforms on 29 December 2026. What was really tried is in [COMPATIBILITY.md](https://github.com/NamHT-Labs/uasa/blob/main/tests/COMPATIBILITY.md).
