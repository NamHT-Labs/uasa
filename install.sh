#!/bin/sh
# Installs the UASA skills for coding agents that read Agent Skills. Needs nothing but sh.
#
#   sh install.sh                    links them into ~/.agents/skills  (Codex, Gemini CLI, Cursor, Windsurf, Antigravity)
#   sh install.sh --claude           links them into ~/.claude/skills  (Claude Code; the plugin is the better way)
#   sh install.sh --project <dir>    copies them into <dir>/.agents/skills, to be committed with the project
#   sh install.sh --remove [...]     removes the links or copies that this script made
#
# It never replaces or deletes anything that is not a UASA skill.
set -eu

here=$(cd "$(dirname "$0")" && pwd)
target="$HOME/.agents/skills"
mode=link
remove=no
while [ $# -gt 0 ]; do
  case "$1" in
    --claude) target="$HOME/.claude/skills" ;;
    --project)
      [ $# -ge 2 ] && [ -d "$2" ] || { echo "--project needs an existing folder" >&2; exit 2; }
      target="$(cd "$2" && pwd)/.agents/skills"
      if [ -L "$(dirname "$target")" ] || [ -L "$target" ]; then
        echo "$target is reached through a link, so nothing is copied there" >&2
        exit 1
      fi
      mode=copy
      shift
      ;;
    --remove) remove=yes ;;
    -h | --help) sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Unknown option $1. Try --help." >&2; exit 2 ;;
  esac
  shift
done

# Ours is a link into a UASA repository, or a copy that carries our mark.
is_ours() {
  [ -L "$1" ] && case "$(readlink "$1")" in */skills/"$(basename "$1")") return 0 ;; esac
  [ -f "$1/.uasa-copy" ]
}

mkdir -p "$target"
blocked=0
for skill in "$here"/skills/*/; do
  skill=${skill%/}
  name=$(basename "$skill")
  place="$target/$name"
  if [ -e "$place" ] || [ -L "$place" ]; then
    if ! is_ours "$place"; then
      echo "left alone: $place exists and was not made by this script" >&2
      blocked=1
      continue
    fi
    if [ -L "$place" ]; then rm "$place"; else rm -r "${place:?}"; fi
  fi
  [ "$remove" = yes ] && continue
  if [ "$mode" = link ]; then
    ln -s "$skill" "$place"
  else
    cp -R "$skill" "$place"
    echo "Copied from UASA by install.sh" > "$place/.uasa-copy"
  fi
done

if [ "$remove" = yes ]; then echo "Removed from $target"; else echo "Installed in $target. Start a new session of your agent."; fi
exit $blocked
