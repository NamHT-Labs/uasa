# Phase 6: Planning

**Goal:** a team can start on Monday, and everybody can tell when something is finished.
**Write:** `testing.md` ([template](../templates/testing.md)) and `plan.md` ([template](../templates/plan.md)), then the `README.md` of the blueprint ([template](../templates/blueprint-readme.md)). Knowledge: [testing.md](../knowledge/testing.md).

1. **Acceptance tests first.** For each must and should, at least one test in the form *given, when, then*, with an identifier (`AT-01`), including the refusal and the limit. Critical rules also get the failing cases from the case walk. Say at which level each is tested.
2. **Milestones.** Each ends with something a user can try. Begin with a thin path through the whole system, with deployment and login, then the riskiest part, then the rest. Use the date and the team from the sources. If it does not fit, say what to cut; do not shrink the estimates.
3. **Tasks.** One to three days each, with an identifier (`T-01`), what is done when it is done, what it depends on, and the tests it makes pass. No task is called "backend".
4. **Risks.** The three to seven that could really happen here, how you would notice early, and what you do then.
5. **Links.** Complete `traceability.yaml`: components, decisions, tasks and tests for each requirement. Deferred requirements are `wont` with a reason.
6. **README.** One page for the person who decides: what will be built, the main decisions with their cost, what is still open, when what is ready. It comes last because it is the summary of what is true now.

## Check, then stop

- Run the checker if Node.js is there: `node <UASA home>/tools/check-blueprint.mjs <project folder>`. It compares quotes with the sources, follows every link, and finds requirements without tests. If it cannot run, do the same by hand with [governance/quality-gates.md](../governance/quality-gates.md), and say so.
- Review the blueprint as [principal-reviewer](../agents/principal-reviewer.md): a fresh subagent if you have one, otherwise yourself after rereading the sources. Fix what it finds. Enter both results into the table "How this was checked"; a blueprint without them is not finished.
- Set G3 to `waiting` and present it as described in [core/execution-policies.md](../core/execution-policies.md).
