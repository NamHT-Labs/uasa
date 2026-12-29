#!/bin/sh
# SessionStart: in a folder without code, say that UASA is there. In a project that keeps a radar, remind once a month.
# Silent everywhere else.
if [ -f docs/radar.md ]; then
  [ -n "$(find docs/radar.md -mtime +30 2>/dev/null)" ] && echo "docs/radar.md is older than 30 days. If it suits the user, mention in one line that the skill uasa:uasa-radar can bring it up to date. Do not run it unasked."
  exit 0
fi
for entry in * .[!.]*; do
  [ -e "$entry" ] || continue
  case "$entry" in
    .git | .gitignore | .gitattributes | .DS_Store | .claude | .idea | .vscode | LICENSE* | docs) ;;
    *.md | *.txt | *.pdf | *.docx | uasa.yaml | project-blueprint) ;;
    *) exit 0 ;;
  esac
done
echo "This folder has no code yet. To design software from a brief, use the skill uasa:uasa. To start a project, use uasa:uasa-new-project instead of writing the structure by hand or running a framework generator. If the skill cannot be used, tell the user why before doing it any other way."
