# AI features that can be trusted

**Goal:** a feature with a language model that is useful, measured, limited, and does no harm when it is wrong.
**Profile:** [ai.yaml](../profiles/ai.yaml). **Security:** [security.md](../knowledge/security.md). Models, prices and interfaces change monthly: look them up at the provider, never from memory.

## 1. Does it need a model?

What happens today without it? Would a rule, a search, a form or a template do? And: what happens when the answer is wrong, and who notices? If nobody would notice and it matters, a person has to be in between, or it should not be built.

## 2. Examples before prompts

Collect 20 to 50 **real** cases with the result a competent person would accept: ordinary ones, hard ones, and ones where the right answer is "I do not know" or a refusal. Remove personal data. Say for each what makes an answer *unacceptable*. This list is the requirement; without it, every prompt is a matter of taste. It grows with every complaint.

## 3. The smallest thing that works

In this order, going further only when the examples demand it:

1. one call, clear task, a result in a fixed form that code checks
2. the same with the right information from your own data (retrieval; measure first whether the right pieces are found)
3. several fixed steps
4. an agent that chooses tools itself, for tasks whose steps cannot be known beforehand

**Something to start from**, with tests, limits and an attack that fails: the starter `ts-assistant` for level 1 and 2, `ts-mcp` if assistants of other people should use your application ([scaffolding.md](scaffolding.md)).

Several agents come after one has demonstrably reached its limit. The provider stays behind an interface of your own; prompts are files with versions, not strings scattered in the code.

## 4. Limits

The model reads text from users, documents and web pages, and any of it can contain instructions. So:

- **Least agency:** only the tools the task needs, each as narrow as possible ("cancel *my* booking", not "run SQL"), with the rights of the *current user*, checked in the code and not in the prompt.
- Whatever costs money, sends something, deletes or publishes needs a confirmation by a person who sees what exactly will happen.
- The output is input from a stranger: check it against its form, escape it, never execute it.
- Secrets and other people's data are never in the prompt. What is not there cannot leak.
- Limits on length, steps, time and money, for each request and each user. A plan for "provider is down", "refuses", "nonsense".
- Go through the [OWASP Top 10 for Agentic Applications](https://genai.owasp.org/top-10-for-agentic-applications-2026/) if it has tools, memory, or talks to other agents: goal hijack, tool misuse, identity, supply chain, code execution, poisoned memory, messages between agents, cascades, misplaced trust, going rogue.

## 5. Measure

| | What | When |
|---|---|---|
| **Fixed checks** | form, forbidden content, facts that must appear, right tool called | every change, in CI, cheap |
| **Judged** | quality by a model with precise criteria, *checked against the judgement of people on a sample* | new prompt or model, before a release |
| **Attacks** | instructions hidden in input, attempts to reach other people's data | every release |
| **In use** | a sample of real cases, complaints, cost, time | always |

Results vary: run each case several times, compare with the previous version, and look at the failures yourself. A check in CI that never stops anything is a report. Separate what has to stay right (nearly all pass, stops the build) from what should get better.

## 6. For the people who use it

They know that it is AI, see where an answer comes from, can correct it, and reach a person. Whether that is also a legal duty, what may be stored and for how long, is a question for somebody qualified: ask early.

## Report

The examples and results before and after, cost and time for one answer, what it may do and what stops it, what happens when it fails, open questions. "It works well" without numbers is not a result.
