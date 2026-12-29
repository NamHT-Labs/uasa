@AGENTS.md

## Claude Code

- Skills: `/add-module` for a new feature, `/record-decision` for a choice that is hard to reverse.
- Roles in `.claude/agents`: `architect` plans, `reviewer` checks a finished change, `test-engineer` closes test gaps.
- Hooks in `.claude/hooks` protect files, check every edit, and run `check` before you finish. Fix what they report; do not work around them.
