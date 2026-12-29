# Orchestration

One agent can do all of this, in order. That is the default, and it is complete.

## Roles

| Role | Looks after | Phase |
|---|---|---|
| [orchestrator](../agents/orchestrator.md) | order, gates, one consistent result | all |
| [requirements-analyst](../agents/requirements-analyst.md) | what is asked, by whom, with what evidence | 1, 2 |
| [domain-architect](../agents/domain-architect.md) | words, rules, borders of the business | 3 |
| [software-architect](../agents/software-architect.md) | candidates, decision, components | 4 |
| [database-architect](../agents/database-architect.md) | data, constraints, migration | 5 |
| [api-architect](../agents/api-architect.md) | contracts, errors, integrations | 5 |
| [security-architect](../agents/security-architect.md) | threats, access, recovery | 5, 8 |
| [implementation-engineer](../agents/implementation-engineer.md) | code that follows the blueprint | 7 |
| [principal-reviewer](../agents/principal-reviewer.md) | finding what everybody else missed | 8 |

## When to delegate

Delegate only if your platform has subagents, the user allows them, and one of these is true:

- **A fresh eye is the point.** The review before G3 is better when the reviewer has not written the design. This is the one case that is worth it in almost every standard or full blueprint.
- **Large reading.** Several long documents or a big codebase, where you need the findings and not the text.
- **Independent parts**, such as data, API and security in phase 5, after the architecture is fixed.

Do not split phases 2 to 4 among agents: each depends on the reasoning of the one before.

## How to delegate

Any general subagent can take a role. Give it, in the prompt:

1. the absolute path of UASA home, and "Read `core/operating-principles.md` and `agents/<role>.md` there, then act as that role";
2. the files to read, and the one question to answer or the file to write;
3. what is already decided and must not be reopened;
4. the form of the answer.

You stay responsible. Read what comes back, check it against the sources, settle conflicts between roles in the open, and write the final version yourself.

## Without subagents

Work through the roles one after the other. For the review, change your point of view on purpose: reread the *sources* first, not your documents; then open the blueprint as somebody who wants to prove it wrong, and follow [agents/principal-reviewer.md](../agents/principal-reviewer.md). Say in the report that author and reviewer were the same.
