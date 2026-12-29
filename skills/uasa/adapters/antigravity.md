# Google Antigravity (app, IDE, CLI)

**Install:** `sh install.sh`, or `sh install.sh --project <folder>` for one repository. Antigravity looks one level deep, so each skill has to lie directly in `skills/`.

**Call it:** `/uasa` in the prompt, or describe the task.

- **Roles:** Antigravity has subagents. To make a role permanent, copy a file from `agents/` to `.agents/agents/`; name and description have the right form already. Give it the absolute path of UASA home when you use it.
- **Budget:** descriptions of all skills, subagents and workflows share a limit. If UASA is not found, disable what you do not use.
- **AGENTS.md** of the project applies as well. If it contradicts UASA, the project wins.
