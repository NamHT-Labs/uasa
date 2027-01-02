---
name: uasa-ai
description: Use when a product gets or has a feature with a language model - chatbot, assistant, summary, extraction, classification, retrieval over documents (RAG), an agent with tools, an MCP server - to design, build, measure, secure or repair it. Also for wrong or varying answers, prompt injection, evals, cost, and the choice between one call and an agent.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# AI features

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. First question: what happens when the answer is wrong, and who notices?
2. Follow [ai-features.md](../uasa/workflows/ai-features.md). Real examples come before prompts.
3. Look up models, prices, limits and interfaces at the provider. Never from memory.
4. Rights are checked in the code, for the current user, never in the prompt.

**Result:** the smallest version that passes the examples, its results against them, cost and time for one answer, what it may do and what stops it, and what happens when it fails.
