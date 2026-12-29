# Cursor

**Install:** `sh install.sh`, or `sh install.sh --project <folder>` for one repository. Cloud agents only see the one in the repository.

**Call it:** `/uasa` in the agent chat, or describe the task.

- **Roles:** Cursor has subagents. To make a role permanent, copy a file from `agents/` to `.cursor/agents/`. Add `readonly: true` for `principal-reviewer`.
- **Rules** in `.cursor/rules` and `AGENTS.md` apply as well. If they contradict UASA, the project wins.
- **Plan mode** may not write files: use it to discuss, and leave it for the documents.
