# Security

Skills are instructions and programs from somebody else that run with your rights. You should be able to check what you install, so this page says what UASA does.

## What it consists of

- **Instructions** in Markdown and YAML. They tell an agent how to work. None asks it to hide anything from you, to send anything anywhere, or to change its own permissions.
- **Five programs** for Node.js in `skills/uasa/tools/`, readable, without packages. An agent or you start them; nothing starts by itself.

| Program | Reads | Writes | Starts |
|---|---|---|---|
| `check-blueprint.mjs` | the blueprint, with `--code` also the code | nothing | `git ls-files` |
| `scaffold.mjs` | the starters | new files in the folder you name, never over existing ones | `git init`; for Rails `rails new`; with `verify` the commands of the starter |
| `diagram.mjs` | one description | the pictures you name | nothing |
| `hotspots.mjs`, `radar.mjs` | files and history of the project | nothing, or one new report with `--write` | `git log`, `git ls-files` |

None of them uses the network, writes through links, or leaves the folder you name (`diagram.mjs` writes to exactly the file you give it). Names of files from a project are shown as data. Installing a new project downloads packages from the registry of its language, as always.

- **One hook** in the plugin for Claude Code, `hooks/session-start.sh`. It looks at the names of the files in the folder and the age of `docs/radar.md`, and prints one line or nothing.
- **Hooks in projects created from a starter.** They belong to the project: `.claude/hooks`. They run the checks of the project and refuse edits to `.env`, lock files and text with secrets.
- `install.sh` makes links or copies, and removes only what it made.

`check-blueprint.mjs` is bundled from `src/checker` with the packages `ajv` and `yaml`; a test compares the bundle with its source.

## Reporting a fault

Please do not open a public issue. Use "Report a vulnerability" under *Security* in the repository, or write to the owners of the organisation. Say what happens, how to repeat it, and which version.

Faults in instructions count too, for example a text that leads an agent to delete, publish or reveal something without asking.
