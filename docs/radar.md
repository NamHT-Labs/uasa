# Radar: UASA, 2026-12-29

What is worth doing next for UASA itself. Made with the skill `uasa-radar`: facts from the tool, checked by hand, and a look outside at the sources.

The tool also proposed limits and traces for "the agent in your product". That was wrong: it had recognised its own search patterns as the use of a model. Both were removed here.

## Proposals

| | Proposal | Why here | Effort | First step | Worth it, if | State |
|---|---|---|---|---|---|---|
| 1 | **Measure the skills with real runs**, with and without them | 16 of 17 skills were never used by a fresh agent; every rule we did measure changed because of it | days | cases for `claude plugin eval`, which compares with and without a plugin and has a limit on cost | a skill that does not beat "no skill" is changed or removed | open, needs a yes: costs money |
| 2 | **A skill that prepares a change for the person who reviews it** | checking AI-written code is the new bottleneck: 38 % find it more work than reviewing colleagues, only 48 % always check before committing ([Sonar](https://www.sonarsource.com/blog/state-of-code-developer-survey-report-the-current-reality-of-ai-coding/), a maker of checking tools) | days | one page for each change: what it is for, the riskiest place, the test that was red before, what was not run | the reviewer finds a planted fault faster than without it | open |
| 3 | **Starters for AI products**: a small assistant with evals and limits, and an MCP server | `uasa-ai` describes it, but nobody can start from tested code; the protocol became stateless with [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog), so older templates are out of date | weeks | an MCP server in TypeScript with two tools, rights for each user, and a test client | its check is green, and an attack with hidden instructions fails | open |
| 4 | **A skill for running software**: release, watch, incident, recovery | the method stops at the last milestone; `operations.md` is knowledge without an entry | days | the workflow for "it is down", tried on a starter | a planted outage is found and written up with its cause | open |
| 5 | **`--code` compares tables and routes** as well | in the example, three gaps between design and schema were only found by hand | days | read `CREATE TABLE` and OpenAPI, compare with `data.md` and `api.md` | the three known gaps are found by the tool | open |
| 6 | **More starters:** .NET, Laravel, Flutter | asked for by nobody yet; the guide names them as missing | weeks each | wait for the first real project | - | open, on demand |
| 7 | **Signed releases with checksums** | skills run with the rights of the user; 26 % of 31,132 examined skills had a vulnerability ([study](https://arxiv.org/abs/2601.10338)) | hours | tags, a list of checksums, a note in the installer | somebody can check a copy without trusting us | open, when the repository becomes public |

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
| Model Context Protocol without handshake; roots, sampling, logging and HTTP+SSE deprecated | 2026-07-28 | `uasa-ai`, `uasa-stack`, proposal 3 | [changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog) |
| OWASP Top 10 for Agentic Applications | December 2025 | `uasa-ai` | [OWASP](https://genai.owasp.org/top-10-for-agentic-applications-2026/) |
| EU AI Act: transparency duties apply since 2 August 2026, for generated content since 2 December 2026; most high-risk duties moved to 2 December 2027 | 2026 | a question in `uasa-ai`, never an answer | [FPF](https://fpf.org/blog/the-ai-act-implementation-timeline-what-changes-under) |
| Malicious skills: 157 confirmed among 98,380 | February 2026 | `SECURITY.md`, the signal `foreign-skills` | [study](https://arxiv.org/abs/2602.06547) |
| Measuring AI features: real cases, automatic scoring, a step in CI that stops regressions, samples from use | - | `uasa-ai` | [MLflow](https://mlflow.org/articles/continuous-llm-evaluation/) |
