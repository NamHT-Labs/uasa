# Architecture: {{pattern}}

A command line tool is mostly decisions between reading and writing. The decisions are kept apart as pure functions (the core);
the shell around them reads arguments and files, calls the core, and writes the result. The core is easy to test, the shell is thin enough to read.

```text
src/
  main.ts                creates the real world: files, clock, terminal, exit code
  cli.ts                 finds the command, prints the help, turns failures into exit codes
  commands/<name>.ts     one command: parse, load, call the core, save, print
  commands/command.ts    what commands may use from outside (Context, TaskStore)
  core/                  types and pure functions
  store/                 the JSON file behind TaskStore
test/                    the core directly, the commands through run()
```

## Who may import whom

| Folder | May import | Must not import |
|---|---|---|
| `core` | itself | Node.js modules, every other folder |
| `commands` | `core`, `node:util` | `store`, `fs`, `cli.ts` |
| `store` | `core`, `commands/command.ts` | the commands |
| `cli.ts` | `commands`, `core` | |
| `main.ts` | everything | |

`eslint.config.mjs` enforces this table. Change both together, with a decision record.

## One call, step by step

`{{name}} done 1` → `main.ts` builds the context → `cli.ts` finds the command → `done.ts` loads the tasks, calls `completeTask`, saves and prints
→ the exit code is 0. `completeTask` throws `UserError` for an unknown number: `cli.ts` prints the line and returns 1.

## Where does it go?

| You have | It belongs in |
|---|---|
| "A task can be completed once", how a line looks | `core` |
| Options and arguments | `commands/<name>.ts` |
| A file, an API, another program | a class next to `store`, behind an interface in `command.ts` |
| A new environment variable | `main.ts`, and the README |

## Tests

| What | Test | Uses |
|---|---|---|
| `core` | every rule and its limits | nothing |
| commands | output, error output, exit code, through `run()` | a temporary folder |

## Leave out what you do not need

Two people running the tool at the same moment can still overwrite each other. If that matters, lock the file or use SQLite, and record the decision.
