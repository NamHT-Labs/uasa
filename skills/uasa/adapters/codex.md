# Codex (CLI, app, IDE extension)

**Install:** `sh install.sh` for yourself, `sh install.sh --project <folder>` for one repository. Or as a plugin: `codex plugin marketplace add <path of a clone>`, then `codex plugin add uasa@uasa`. Codex follows links. It looks in every folder from the current one up to the root of the repository.

**Call it:** `$uasa` and choose it from the list, or describe the task. Codex shows them as `uasa:uasa`, `uasa:uasa-review` and so on.

- **Discovery:** newer versions put only names and locations of skills into the prompt, not the descriptions. Naming it is therefore the sure way. `omit_skill_descriptions = false` under `[features]` in `~/.codex/config.toml` brings the descriptions back.
- **Roles:** give a general subagent the role file. For a permanent agent, create `.codex/agents/<name>.toml` with `name`, `description` and `developer_instructions`; one line that points to the role file is enough.
- **Sandbox:** the documents are written into the workspace, so it needs write access there. The checker needs no network.
- **AGENTS.md** of the project applies as well. If it contradicts UASA, the project wins.
