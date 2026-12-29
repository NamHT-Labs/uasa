# Any other agent

It needs to read files and, for the documents, to write them. Put the folder `skills` of the repository anywhere, for example at `tools/skills` in the project, and add this to the file with instructions that your agent always reads (`AGENTS.md`, a rules file, the system prompt):

```markdown
## Architecture work

For requirements, architecture, design, planning, reviews, or building from a blueprint:
read `tools/skills/uasa/SKILL.md` first and follow it. Paths in it are relative to `tools/skills/uasa/`.
```

**A chat without files** (ChatGPT, Claude or Gemini in the browser): attach `SKILL.md`, `core/operating-principles.md`, `core/execution-policies.md`, the workflow you need, and its templates. Ask for one document at a time. There is no checker then, so ask for the list in `governance/quality-gates.md` at the end.

With a small context window, load one phase at a time. Each phase reads only `operating-principles.md`, its own file, and the documents of the phases before it.
