# Why UASA is built this way

## Purpose

An agent that starts a project should first understand it, then decide, then build, and the structure it decided on should still be there a year later. The first half is a working method (Markdown), the second needs tools (starters, checks, hooks). They began as two projects, UASA and project-forge, and are one since 1.2, because each was incomplete: a blueprint without code to start from, and a skeleton without a reason.

**Not the aim:** choosing a database, a login or a host by default; deploying; converting existing projects.

**It would have failed if** people skip it because it costs more than it gives, a new project is red on its first check, or a document promises what nothing checks.

## Decisions

| Decision | Reason | Price |
|---|---|---|
| One skill holds the method, twenty-two short ones are entries for one kind of task | six platforms document this format; a narrow skill is found by its task and can be called by name; the method is not written twice | all nine have to be installed side by side, about 1,700 tokens in every session of Claude Code, the nine roles included |
| `skills/<name>/` and links between neighbours | the one layout that plugins and skill folders of all platforms understand | - |
| Core in Markdown, tools optional | the method works in any agent, also without Node.js | without the tools, checks depend on diligence |
| Guidance only where an agent failed without it | what a model does anyway costs context and gives nothing | every change needs a run to prove it |
| Slots and checks before reminders | a missing cell in a table is seen, a forgotten sentence is not | templates look strict |
| The agent decides, a script types | the same 40 to 80 files every time, tested beforehand | starters have to be kept up to date |
| Patterns by ecosystem | Rails is not forced into ports and adapters, Go gets no four layers of folders | starters are less alike; the `tasks` example and the error codes connect them |
| Borders are checked by a tool of the language | works in CI and for people without an agent | five tools to know |
| Schema and API are tried on a real database before the code | turning the example into SQL showed three gaps that two reviews had missed | needs Docker, or a database |
| Every rule is broken on purpose once | a check that was never red may not work | `verify` takes longer |
| Projects stand on their own | they keep working when UASA is removed, and for colleagues without it | shared parts are copied into each project |
| One place for decisions | with a blueprint, the project uses its records | - |
| An own small tool for diagrams, and archify if it is there | every platform gets good pictures without installing anything; for video and more types there is something better | an own layout to maintain; 400 random graphs in a test keep it honest |
| The radar needs a place in the code for each proposal, and names its sources with dates | advice without evidence is a list of trends | it can miss things or be wrong, so the skill checks every fact |
| "Blueprint" is the design, "starter" the skeleton | the two words were one, and were confused | - |
| Hooks in projects use Node.js, for every language | one version to maintain | without Node.js the hooks do nothing; CI still checks |
| The hook that runs before a stop lets go after three failures | no endless loop | then only a warning remains |
| npm in the TypeScript starters | comes with Node.js; Yarn 4 needs an extra step | teams with another manager change a few lines |

## Known limits

- The example of the starters keeps its data in memory, except Rails (SQLite) and the command line tool (a file). `/add-adapter` leads to a real database.
- The check for Rails reads the code and does not see `send` or constants built from strings.
- The hook against secrets knows common forms. It replaces no scanner.
- What was measured, and what was not: [tests/evaluation/RESULTS.md](../tests/evaluation/RESULTS.md), [tests/COMPATIBILITY.md](../tests/COMPATIBILITY.md).
