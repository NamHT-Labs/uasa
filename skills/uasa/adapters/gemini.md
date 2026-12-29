# Gemini CLI

**Install:**

```sh
sh install.sh                                       # links all nine skills
gemini extensions install <path or repository>      # or as an extension; asks whether you trust it
```

Check with `gemini skills list`.

**Call it:** describe the task. Gemini asks for permission before it activates a skill; that also allows it to read the files of the skill.

- **Roles:** Gemini has subagents. To make a role permanent, copy a file from `agents/` to `.gemini/agents/`; name and description have the right form already. Give it the absolute path of UASA home when you use it.
- **GEMINI.md** of the project applies as well. If it contradicts UASA, the project wins.
