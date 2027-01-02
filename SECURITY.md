# Security

Skills are instructions and programs from somebody else that run with your rights. You should be able to check what you install, so this page says what UASA does.

## What it consists of

- **Instructions** in Markdown and YAML. They tell an agent how to work. None asks it to hide anything from you, to send anything anywhere, or to change its own permissions.
- **Nine programs** for Node.js in `skills/uasa/tools/`, readable, without packages. An agent or you start them; nothing starts by itself.

| Program | Reads | Writes | Starts |
|---|---|---|---|
| `check-blueprint.mjs` | the blueprint, with `--code` also the code | nothing | `git ls-files` |
| `scaffold.mjs` | the starters | new files in the folder you name, never over existing ones | `git init`; for Rails `rails new`; with `verify` the commands of the starter |
| `delivery-check.mjs` | workflows, container files, manifests and Terraform of the project; never prints their content | nothing | `git ls-files` |
| `migration-check.mjs` | SQL migrations of the project | nothing | `git ls-files`, `git diff`, `git rev-parse` |
| `slo.mjs` | the numbers you give it | nothing | nothing |
| `diagram.mjs` | one description | the pictures you name | nothing |
| `hotspots.mjs`, `radar.mjs`, `change-risk.mjs` | files and history of the project | nothing; `radar.mjs` one new report with `--write` | `git log`, `git ls-files`, `git diff`, `git merge-base`, `git rev-parse` |

A project that a tool reads may come from anybody: Git never reads the configuration or the hooks of the project: it works on a temporary copy of the repository folder with a configuration of our own, and does not look into the files of submodules (from 1.8.0). This covers the ways we know. For a project you have reason to distrust, work in a container.

None of them uses the network, writes through links, or leaves the folder you name (`diagram.mjs` writes to exactly the file you give it). Names of files from a project are shown as data. Installing a new project downloads packages from the registry of its language, as always.

- **Two hooks** in the plugin for Claude Code. `hooks/session-start.sh` looks at the names of the files in the folder and the age of `docs/radar.md`, and prints one line or nothing. The gate guard (`check-blueprint.mjs --hook`) runs before each edit and shell command: it reads the call, `uasa.yaml` and `status.yaml`, writes nothing and starts no program, and denies or asks. It is not a sandbox.
- **Hooks in projects created from a starter.** They belong to the project: `.claude/hooks`. They run the checks of the project and refuse edits to `.env`, lock files and text with secrets.
- `install.sh` makes links or copies, and removes only what it made.

`check-blueprint.mjs` is bundled from `src/checker` with the packages `ajv` and `yaml`; a test compares the bundle with its source.

## Checking a copy

From version 1.5.0, every release has two files: the archive, and a list with a checksum for each file of the skills. GitHub signs for both that they were built from this repository, by [this workflow](.github/workflows/release.yml), without a key that we could lose. With the [GitHub CLI](https://cli.github.com):

```sh
gh release download v1.10.0 --repo NamHT-Labs/uasa
gh attestation verify uasa-1.10.0.sha256 --repo NamHT-Labs/uasa
```

Then compare a copy, wherever it is installed. `<skills>` is the folder in which `uasa` lies, such as `~/.agents/skills` or `.agents/skills`; `<list>` is the full path of the downloaded list:

```sh
cd <skills>
shasum -a 256 --check --quiet <list>
find uasa uasa-* -type f ! -name .uasa-copy ! -name .DS_Store | sort | diff - <(cut -c67- <list> | sort)
```

No output means: nothing was changed, and nothing was added. This proves where the files come from. Whether you trust what they say is still yours to judge; they are short, read them.

## Reporting a fault

Please do not open a public issue. Use "Report a vulnerability" under *Security* in the repository, or write to the owners of the organisation. Say what happens, how to repeat it, and which version.

Faults in instructions count too, for example a text that leads an agent to delete, publish or reveal something without asking.
