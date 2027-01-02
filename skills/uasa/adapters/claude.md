# Claude Code

**Install as a plugin** (updates and the roles as subagents included):

```sh
claude plugin marketplace add NamHT-Labs/uasa      # or the path of a local copy
claude plugin install uasa@uasa
```

Then `/uasa:uasa`, `/uasa:uasa-review` and so on, or simply describe the task. **Or as plain skills:** `sh install.sh --claude`, then `/uasa`.

- **UASA home** is the "base directory" that Claude Code names when it loads the skill.
- **Permission:** unless you work in auto mode, Claude Code asks before the skill reads its own files. Allow it once for the session, or for good in `~/.claude/settings.json`:

  ```json
  { "permissions": { "allow": ["Read(~/.claude/skills/uasa*/**)", "Read(~/.claude/plugins/cache/uasa/**)"] } }
  ```

  Copies in the project at `.claude/skills/` need no permission.
- **Roles:** with the plugin they are subagents such as `uasa:principal-reviewer`. As a plain skill, give a general subagent the role file, as described in [core/orchestration.md](../core/orchestration.md).
- **Gate hook:** the plugin denies code while G3 is closed and asks the user before the gate opens. With plain skills, add it to `.claude/settings.json` yourself: a `PreToolUse` hook, matcher `Write|Edit|MultiEdit|NotebookEdit|Bash`, command `node <UASA home>/tools/check-blueprint.mjs --hook` with the full path. Where it denies, do what it says; do not look for another way to write.
- **Questions at a gate:** `AskUserQuestion`, at most four questions at once.
- **PDF:** the Read tool, with `pages` for long files. **DOCX:** a docx skill if there is one, otherwise the commands in phase 1.
- **claude.ai and Cowork:** upload the folder as a skill. There are no subagents from the plugin there.
