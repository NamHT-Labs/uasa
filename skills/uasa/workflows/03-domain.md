# Phase 3: Domain

**Goal:** the words, rules and borders of the business, before any technology.
**Write:** `domain.md` ([template](../templates/domain.md)). Knowledge: [knowledge/ddd.md](../knowledge/ddd.md).

1. **Glossary.** The words the business uses, one meaning each. If two groups use one word differently ("customer" in sales and in support), you have found a border.
2. **Things and their life.** For each central thing: what identifies it, which states it goes through, who moves it from one to the next, and what can never be undone. Draw the states when there are more than three.
3. **Rules.** Every rule with its requirement. Mark the **critical** ones: breaking them costs money, health, trust or data. There are usually one to five. They get the case walk in phase 5.
4. **Workflows.** The three to seven that make up most of the work, step by step, with the point where each can go wrong.
5. **Areas.** Group what changes together and speaks one language. For each: what it owns, what it only asks for, and whether it is the reason the product exists (core), necessary (supporting) or bought elsewhere (generic). Put the effort into the core.

Keep to what the sources support. A small project may need one page and a single area; say so and go on.

**Done when** each critical rule is written so exactly that two people would test it the same way.
