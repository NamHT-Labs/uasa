# Starting the code: from a decision to a skeleton that runs

**Goal:** the first commit has the right structure, passing tests, and rules that a machine watches.
**Used by:** phase 7 before the first milestone, and directly when the user only wants a new project.
**Knowledge:** [stack-selection.md](../knowledge/stack-selection.md).

A *starter* is a tested project skeleton in [starters/](../starters/README.md). A *blueprint* is the design. They are different things, and a starter never makes the decision.

## 1. What is decided?

- **There is a blueprint:** take language, type and structure from `architecture.md` and `decisions/`. G3 must be open, as in [07-implementation.md](07-implementation.md). Do not reopen anything.
- **There is none:** find out what it does and for whom, type, language, folder, name, and what is fixed (company stack, hosting, team). Ask only what would change the result, in one round; decide the rest and say so. If the language is open, recommend one from *their* case: look at neighbouring projects first, then at the task.

A new skeleton contains no business decisions, so it needs no blueprint. If the user describes several features, sensitive data or a contradiction, say in one sentence that phases 1 to 6 would pay off first, and let them choose.

## 2. Choose a starter

```sh
node <UASA home>/tools/scaffold.mjs list --json
```

Each entry says when it fits, when it does not, its options, and which tools this machine lacks.

- Take `whenNotToUse` seriously. If it describes this project, propose the simpler way, even without a starter.
- A starter ending in `-enterprise` has the classic folders (DTO, entity, validator ...). When a team names folders it needs, or the choice is open, see [structure-backend.md](../knowledge/structure-backend.md) or [structure-frontend.md](../knowledge/structure-frontend.md) and say which you take.
- One recommendation with its reason, and the strongest alternative.
- **No starter fits, or there is no Node.js:** say so plainly. Then follow "No starter for it?" in [stack-selection.md](../knowledge/stack-selection.md). Never pretend that a structure typed from memory is a tested one.

## 3. Create

Tell the user in one short message: starter, pattern, folder, name, options, and what you assumed. Wait only if you assumed something they may not want.

```sh
node <UASA home>/tools/scaffold.mjs new <starter> <folder> --name <kebab-case> --description "<one sentence>" [--set key=value]
```

- It never overwrites. If files are in the way, show them and ask; do not delete them.
- With a blueprint in `project-blueprint/`, its `decisions/` stay the only place for decisions, and `AGENTS.md` of the project points to it. For another folder add `--blueprint <folder>`.
- Follow the rules of the workspace for where projects go.

## 4. Prove it

Run the `setup` and then the `check` command that were printed. Quote the result. If a tool is missing, name it and how to get it, and leave the installation to the user. If the check is red, find the reason; never change rules, tests or hooks to get green. If the starter itself is at fault, say so.

## 5. Make it theirs

- Two or three sentences about this project in `README.md` and `AGENTS.md`: purpose, users, the most important words of the domain.
- Leave the `tasks` example until the first real module exists. It is the pattern to copy.
- With a blueprint: compare "Folders" in `architecture.md` with what is there now, and correct the document if they differ. Tick the setup task in `plan.md`.

## 6. Hand over

What was created and why, the result of the check, how to start it, and what helps next: the skill `/add-module`, the roles, and the hooks that check each edit. They belong to the project and work when a session starts **in that folder**. Name the first module you would build, and offer to do it.

Do not commit, create a remote repository or push unless the user asks.
