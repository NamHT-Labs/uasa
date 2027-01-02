# Working on UASA itself

This file is for people and agents that change this repository. Using UASA begins in [README.md](README.md), the method in [skills/uasa/SKILL.md](skills/uasa/SKILL.md). Reasons for the design: [docs/DESIGN.md](docs/DESIGN.md).

| Purpose | Command |
|---|---|
| Set up | `npm install` |
| All tests, a few seconds, no network | `npm test` |
| The tests with coverage; fails under 90 % for any file | `npm run coverage` |
| After a change in `src/checker` or `schemas` | `npm run build` |
| Check the example blueprint | `npm run check:example` |
| Create, build and test one starter, and break each of its rules | `node skills/uasa/tools/scaffold.mjs verify <id>` |
| All starters; needs the tools of every language | `npm run verify` |
| Draw a changed diagram again | `node skills/uasa/tools/diagram.mjs <file>.json --out <file>.svg` |
| Prove the example on a real MySQL; needs Docker | `bash examples/clinic-booking/contracts/case-walk.sh` |
| Try UASA with a real agent; costs money | [tests/evaluation/README.md](tests/evaluation/README.md) |

## Rules

- **No runtime needed.** The method is Markdown and YAML. Node.js is only for the tools, which have no dependencies at run time.
- **Write what changes behaviour.** Before adding guidance, watch an agent do the task without it. If it does it right anyway, leave the text out. Results so far: [tests/evaluation/RESULTS.md](tests/evaluation/RESULTS.md).
- **Slots before reminders.** If agents forget something, give it a column or heading in a template, or a rule in a checker. "Do not forget" is the weakest form.
- **The core names no platform.** Whatever is special about one goes to `skills/uasa/adapters/`.
- **A blueprint is the design, a starter is the skeleton.** Do not mix the words.
- **Each fact has one place.** Link to it from elsewhere. The narrow skills say *when* and *what comes out*; *how* is in `skills/uasa/workflows`.
- **A new skill** needs a task that people name in their own words and that no other skill covers. Its description says when to use it and, where it is close to another, when not.
- **The radar has to be right.** A signal needs a reason, and a source that somebody has read themselves, not its summary in a search. Try a new one on real projects, also for what it should *not* say.
- **Light entry.** `uasa/SKILL.md` under 800 words, the narrow ones under 350, other files under 1,300. No link leaves `skills/`.
- **Changed a starter?** Verify it. `ts-api` or `ts-web`: verify `ts-fullstack` too, which is composed of them. `_shared` or `_hexagonal`: at least one per language.
- **No document promises what no machine checks.** Every "must not import" of a starter has a probe.
- **Versions and platforms change.** Look up package versions in the registry and formats in the documentation. Note in [tests/COMPATIBILITY.md](tests/COMPATIBILITY.md) what was really tried.
- Version numbers in `package.json`, all `SKILL.md` files, all plugin manifests and `CHANGELOG.md` change together; a test compares them. A change that breaks existing `traceability.yaml` or `status.yaml` files is a new major version.
