# Radar: UASA, 2026-12-29

What is worth doing next for UASA itself. Made with the skill `uasa-radar`: facts from the tool, checked by hand, and a look outside at the sources.

The tool also proposed limits and traces for "the agent in your product". That was wrong: it had recognised its own search patterns as the use of a model. Both were removed here.

## Proposals

| | Proposal | Why here | Effort | First step | Worth it, if | State |
|---|---|---|---|---|---|---|
| 1 | **Measure `uasa-ops` and `uasa-handover` where they can act** | in four cases where agents could only read, the model alone did as well ([results](../tests/evaluation/RESULTS.md#d-single-questions-with-and-without-the-skills)). They stay as skills of their own, the owner decided on 29 December 2026 | days | a case with a project that runs and an agent that may run its checks, so that the tool runs and tests are seen failing | a skill that does not beat "no skill" there either is looked at again | open, costs money and needs rights to run commands |
| 2 | **Cases for the skills that were never measured** | most of them: tools have tests, instructions do not (UASA 1.8) | days | one case for each, beginning with `uasa-feature` and `uasa-refactor`, which are used most and need rights to write and run | a skill that does not beat "no skill" is changed or removed | open, costs money |
| 3 | **Run the evals of `ts-assistant` with real models** | the starter promises that its evals tell models apart; that was only shown with a fake one | hours | an API key, `npm run eval -- --runs 3` with two models | the results are in its documentation | open, needs a key and costs a little |
| 4 | **`--code` for schemas that are not SQL files** | Rails and Alembic projects only get a note that nothing was compared | hours | read a dump of the schema given with an option | the Rails starter with a planted column is found | open |
| 8 | **Skill selection with other plugins installed** | alone, the right skill was picked; in real use other plugins compete ([results](../tests/evaluation/RESULTS.md#e-which-skill-is-picked)) | hours, costs money | the routing cases in a session with the owner’s plugins | the same hit rate as alone | open, needs a yes |
| 9 | **A case where a tool decides** | with commands allowed, the model alone still found everything ([results](../tests/evaluation/RESULTS.md#f-the-same-questions-when-agents-may-run-commands)) | days, costs money | real repositories that are too large to read, on a machine where `git` runs in the sandbox | with UASA finds what without misses, or costs clearly less | open, needs a yes |
| 10 | **Shorten or remove** the textbook pages (patterns, principles, styles) and merge close skills | studies of 2026 found compact skills help more than long ones | hours | measure with and without one page | nothing gets worse and less is loaded | open, the owner decides |
| 5 | **More starters:** .NET, Laravel, Flutter | asked for by nobody yet; the guide names them as missing | weeks each | wait for the first real project | - | open, on demand |

## Done in 1.9.0

| Proposal | What came out |
|---|---|
| Check migrations | `migration-check.mjs` |
| Watch the supply chain | checks in `delivery-check`, Dependabot in the starters; no secret scanner of our own |

## Done in 1.5.0

| Proposal | What came out |
|---|---|
| Measure the skills with real runs | five cases in [evals](../evals), run with and without UASA. It helped with a decision, hardly with a rule, not with an outage or a pull request |
| A skill that prepares a change for its reviewer | `uasa-handover` and `change-risk.mjs`. In a test, the tool puts a lost check and its lost test before 30 harmless files |
| Starters for AI products | `ts-mcp` and `ts-assistant`. In both, a model that obeys every hidden instruction reaches nothing it should not |
| A skill for running software | `uasa-ops`. A planted outage was found and explained with its cause; the model alone could do that too |
| `--code` compares tables and routes | the three gaps that were only found by hand are found by the tool |
| Signed releases with checksums | [how to check a copy](../SECURITY.md#checking-a-copy) |

## Looked at and not proposed

| Idea | Why not |
|---|---|
| Search in the knowledge base with vectors | some twenty short files; an index page finds the right one. The own profile for AI says the same |
| Writing long instruction files for every repository | in a [study](https://arxiv.org/abs/2602.11988), context files did not generally raise the rate of solved tasks and cost over 20 % more; overviews did not help. The starters keep theirs to commands and rules that a check enforces |
| Several agents that discuss a design | the phases depend on each other. One fresh reviewer brings most of the gain |
| A skill for every framework | the platforms and the official documentation do that better and more currently |
| Installing tools or skills by itself | the radar proposes, people decide |

## Seen outside

| What | Since | Touches us | Source |
|---|---|---|---|
| Model Context Protocol without handshake; roots, sampling, logging and HTTP+SSE deprecated | 2026-07-28 | `uasa-ai`, `uasa-stack`, the starter `ts-mcp` | [changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog) |
| OWASP Top 10 for Agentic Applications | December 2025 | `uasa-ai` | [OWASP](https://genai.owasp.org/top-10-for-agentic-applications-2026/) |
| EU AI Act: transparency duties apply since 2 August 2026, for generated content since 2 December 2026; most high-risk duties moved to 2 December 2027 | 2026 | a question in `uasa-ai`, never an answer | [FPF](https://fpf.org/blog/the-ai-act-implementation-timeline-what-changes-under) |
| Malicious skills: 157 confirmed among 98,380 | February 2026 | `SECURITY.md`, the signal `foreign-skills` | [study](https://arxiv.org/abs/2602.06547) |
| Measuring AI features: real cases, automatic scoring, a step in CI that stops regressions, samples from use | - | `uasa-ai` | [MLflow](https://mlflow.org/articles/continuous-llm-evaluation/) |
