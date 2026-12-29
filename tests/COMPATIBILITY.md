# What was really tried

Documentation says what should work. This table says what did, on 29 December 2026.

| Platform | Installing and finding | A whole task | How |
|---|---|---|---|
| Claude Code 2.1.232 (1.4), 2.1.358 (1.5.0) | ✔ as plugin, also straight from GitHub: 17 skills in 1.4, 9 roles, 1 hook | ✔ blueprint, fast lane, new project, and five single questions, see [evaluation/RESULTS.md](evaluation/RESULTS.md) | `claude -p ... --plugin-dir`, `claude plugin eval` |
| Codex CLI 0.180.0 (1.4) | ✔ with `install.sh` and as a plugin: 17 skills each, shown as `uasa:uasa` and so on | not tried, needs an account | `codex debug prompt-input` |
| Gemini CLI 0.74.1 (1.4) | ✔ with `install.sh` and as an extension: 17 skills each | not tried, needs an account | `gemini skills list` |
| Cursor | not tried; paths from its documentation | not tried | - |
| Windsurf (Devin Desktop) | not tried; paths from its documentation | not tried | - |
| Antigravity | not tried; paths from its documentation | not tried | - |

## Starters

`node skills/uasa/tools/scaffold.mjs verify` on 29 December 2026: create, install, check, build, and break each rule once.

| Starter | Where |
|---|---|
| `ts-api`, `ts-web`, `ts-cli`, `ts-fullstack`, `py-api`, `java-api`, `ts-mcp`, `ts-assistant` | macOS, tools of the machine |
| `go-api` | macOS, Go 1.27.5 unpacked in a temporary folder |
| `rails-api` | container with Ruby 4.0.10. On Ruby 4.0.0 its check is red on purpose: Brakeman reports CVE-2026-132825 |

If you try one, add a line with the version, the date, and what happened.
