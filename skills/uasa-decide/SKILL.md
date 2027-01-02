---
name: uasa-decide
description: Use when one technical decision has to be made, questioned or written down - whether to use microservices, Kafka, a certain database, framework, cloud service or pattern, build or buy, or when somebody asks for an ADR. Not for a complete system design.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# One decision

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. **The question.** Write it as one sentence with a question mark. What happens if nobody decides? If the answer is "nothing", say so; that is a result.
2. **The need behind it.** Who wants this, and what should be better afterwards? Look for numbers in the project and the sources. What is missing is an Assumption, or one question to the user.
3. **Compare** as in [04-architecture.md](../uasa/workflows/04-architecture.md), steps 1 to 4, only for this question. Doing nothing and the option somebody asked for are always among the candidates. Read the knowledge file that fits: [index.md](../uasa/knowledge/index.md).
4. **Test the favourite.** What would make it wrong within a year? What does it cost to go back?
5. **Record** it with [adr.md](../uasa/templates/adr.md), where the project keeps its records: the blueprint's `decisions/`, `docs/decisions`, `docs/adr`. Status `proposed`.

**Result:** the recommendation in two sentences, the strongest argument against it, what would change it, and the record. The owner decides. If they have already decided, write the record with their decision and your objection.
