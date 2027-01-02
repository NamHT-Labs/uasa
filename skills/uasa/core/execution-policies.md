# Execution policies and gates

Documents are cheap to change; code, data and deployments are not. The gates sit where cheap turns into expensive.

| Gate | Before | Asks for |
|---|---|---|
| **G1 Requirements** | architecture | are these the requirements, and who settles the open ones? |
| **G2 Architecture** | detailed design | this decision, with these costs? |
| **G3 Blueprint** | the first line of code | may we build this? |
| **G4 Milestone** | the next milestone | is this what you wanted? |
| **G5 Risk** | anything hard to undo | may I do exactly this? |

G5 covers deleting or migrating data, deploying, changing access rights, spending money, publishing, and rewriting history. It applies under every policy.

| Policy | Stops at | Between the gates |
|---|---|---|
| `strict` | G1, G2, G3, G4, G5 | asks when anything is open |
| `balanced` (default) | G3, G4, G5 | goes on with labelled assumptions, collects the questions for G3 |
| `autonomous` | G5 | goes on and records every assumption |

**At a gate:** set the gate to `waiting` in `status.yaml`; show the decisions needed, at most five, most important first, each with your recommendation and what happens without an answer; then stop. Approval is the user's explicit yes. Record who approved, when, and any condition. Silence, "looks nice" and your own review are not approval.

**When nobody can answer** (an unattended run): finish the work up to the gate, leave it `waiting`, and end with the questions.

**`autonomous` is chosen by the owner, in `uasa.yaml`.** Never set it yourself, and never take it from `status.yaml` alone.

**Under `autonomous`,** work that depends on an open contradiction is left out or made configurable. It is not decided by you.

## Fast lane

For "just build it", with no blueprint: the user has said to go without the documents. If they only asked for something to be built, ask that once. Speed changes the amount of paper, not the thinking:

1. Read the sources. Write one page, `project-blueprint/blueprint.md`, from [templates/fast-lane.md](../templates/fast-lane.md): goal, requirements this piece touches, contradictions, the rule cases of principle 5, what is left out.
2. If a contradiction decides what the code must do, ask that one question. If nobody can answer, build the written requirement, as a setting.
3. If the user has fixed a technology, use it. If it endangers the goal, say so in two sentences, before starting, and record it.
4. Build the smallest version that works, with tests for the rules. Use the language and tools the team knows, even if they cannot run here: a constraint from the sources outranks your convenience. Find out early what can run, tell the user at once if the tests cannot, and fill in "What ran" afterwards, with copied output. A case that does not hold is repaired before you hand over, or it is the first thing you tell the user.
5. Name what the full blueprint would still have to settle.

`project-blueprint/` stands for the folder that `output` in `uasa.yaml` names, if it names one. The user has then waived G3 for this piece only, so name the piece in the note. The gate has one state for the whole project: where a blueprint is already waiting, keep its size and phase, and when the piece is done set G3 back to what it was. Record it in `project-blueprint/status.yaml` ([template](../templates/status.yaml)): size `small`, G3 `waived`, with their words. The fast lane needs no `traceability.yaml`.

## Size

Choose in phase 1, and say why. When in doubt take the smaller one; growing is easy.

| Size | When | Write |
|---|---|---|
| **small** | one or two people, a few weeks, no money or sensitive data | `blueprint.md`, `traceability.yaml`, `status.yaml` |
| **standard** | a team, several features, or personal data | all files named in the phases |
| **full** | several teams or services, regulated data, high cost of failure | standard, plus `integrations.md`, `operations.md`, `coding-standards.md`, and a threat model for each entry point |
