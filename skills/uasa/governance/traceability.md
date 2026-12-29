# Traceability

`traceability.yaml` answers two questions: *why is this here?* and *how do we know that it works?* It is the only place where identifiers are linked; the documents just use them.

| Prefix | Is | Lives in |
|---|---|---|
| `FR-01` | functional requirement | `requirements.md` |
| `QR-01` | quality requirement | `requirements.md` |
| `CON-01` | constraint | `requirements.md` |
| `Q-01` | open question | `requirements.md` |
| `ADR-0001` | decision | `decisions/0001-*.md` |
| `T-01` | task | `plan.md` |
| `AT-01` | acceptance test | `testing.md` |

Rules:

- Identifiers are never used again. A dropped requirement stays, with priority `wont` and a reason.
- Components are written as in `architecture.md`.
- Fill it in phase by phase: requirements in 2, components and decisions in 4, tasks and tests in 6, `verified` in 8.
- Use the identifier in the name of the test or in the commit, so that the way back works as well.
- When code exists, write under `places` where each component lives. `check-blueprint.mjs --code` then finds modules nobody asked for, and finished requirements without a test.
- Constraints need a decision or component that respects them, not a test.

**Reading it:** a requirement without a test is unproven. A component that no requirement names is a candidate for removal. An assumption with many links is a risk: clear it up first.
