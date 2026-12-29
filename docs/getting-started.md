# Getting started

Ten minutes for the first design, one for the first project. You need an agent with UASA installed ([README](../README.md#install)). For projects and the checker also Node.js 22 or later.

## A. From a brief to a design

**1. Put what you have into a folder.** A brief, minutes, a PDF, mails. It need not be complete or free of contradictions. To try it, copy [examples/clinic-booking/brief.md](../examples/clinic-booking/brief.md) into an empty folder.

**2. Start your agent there and say:**

> Read brief.md and write a blueprint my team can build from.

The agent says which size it chooses and where it will stop. After each phase it reports in two or three lines.

**3. Read `project-blueprint/README.md`.** One page. The first table asks you for decisions, with a recommendation and what happens if you do not answer.

**4. Look at two more places,** even if you have little time:

- "What we added" in the same file: everything the client did not ask for. Strike out what you do not want.
- The case walk in `data.md`: the critical rules, tried in every awkward situation.

**5. Decide.** For example:

> Questions 1 and 4: as recommended. Question 2: two hours, Dr. Osei is right. Approved, in the name of Hanna.

The agent records who approved what and when in `status.yaml`. Only now may it write code.

## B. From the design to code

> Set up the project for the blueprint.

It uses a starter that fits the decisions, or says that none does. Then:

> Turn the data and API design into migrations and OpenAPI.

This often finds a gap or two in the design; they are closed there first. Then:

> Build milestone 1.

One task at a time: the test, the code, the checks. At the end you can try something, and the agent waits for your word.

## C. Only a new project

> Start a Python API for our warehouse in this folder. My team knows Python.

It chooses a starter, creates the project, installs it, runs the checks and shows the result. **Open a new session inside the project afterwards:** its own skills and hooks are loaded only then. The first one you need is `/add-module`.

## D. Something that already exists

> How does this repository really work?

You get `docs/system-map.md`, including a table of what the README claims and whether it is true. From there:

| You want | Say |
|---|---|
| a new function | "Add an export to CSV." |
| another technology | "Replace SQLite by Postgres." |
| cleaner code | "Where would refactoring pay off?" |
| a safety net | "Write tests for the billing." |
| a picture | "Draw what happens when somebody books." |
| ideas | "What should we improve next?" |

## Habits that help

- **Give numbers.** "300 bookings a day, three developers, ten weeks" decides more than any principle.
- **Say who decides.** Otherwise the agent asks you everything.
- **Contradict it.** "Why not two services?" is a good question. The answer has to come from your requirements.
- **Do not skip the gate because the text reads well.** Good texts are the easy part.
