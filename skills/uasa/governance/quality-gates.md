# Quality gates

A gate is passed when each line is true and you could show it. "Mostly" is no. Lines marked ⚙ are tested by the checker (`tools/check-blueprint.mjs`); without Node.js, go through them by hand and say so in the report.

## Before G1: requirements

- [ ] Every source is listed as read, partly read or unreadable.
- [ ] ⚙ Every requirement has a label, and Confirmed ones quote the source word for word.
- [ ] ⚙ Every Assumption says what breaks if it is wrong; every Open question names who answers.
- [ ] Every sentence of the sources that asks for something has a requirement or is listed as out of scope.
- [ ] Contradictions are listed with both sources and the person who decides.
- [ ] Wishes for a technology are not among the requirements.

## Before G2: architecture

- [ ] The load was calculated from the sources, or it is an Assumption.
- [ ] Doing less and the option asked for by a stakeholder were both compared.
- [ ] Each component names a requirement.
- [ ] ⚙ Expensive decisions have a record, with rejected candidates and what would change the decision.
- [ ] The decision can be run by the people who are there.

## Before G3: blueprint

- [ ] Every critical rule was walked through every case in principle 5, against the constraints as written. All hold.
- [ ] Data, API and components use the same names and states.
- [ ] Each entry point has an answer to: who may, for which object?
- [ ] ⚙ Every must and should leads to a component, a task and a test.
- [ ] ⚙ All links, records, tasks and tests that are mentioned exist.
- [ ] Recovery is described, with the data that may be lost and the time it takes.
- [ ] Somebody who did not write it has reviewed it, or the report says that nobody did.
- [ ] No document could be left out without a question remaining unanswered.

## Before G4: milestone

- [ ] The project's checks ran and are green; the output is quoted.
- [ ] Each acceptance test of the milestone ran, and was seen failing once.
- [ ] Module borders were checked by a tool, or by reading the imports.
- [ ] Code and blueprint agree, or the difference has a record.
- [ ] Findings that would hurt users are fixed.

## Before G5: risk

- [ ] Exactly what will happen is written in one sentence, with the numbers (rows, users, money).
- [ ] It was tried on a copy, if that is possible.
- [ ] The way back is known and was tried, or it is stated that there is none.
- [ ] The user agreed to *this* step, not to the project in general.
