#!/usr/bin/env bash
# SessionStart (startup, clear): print one line per handoff note, so a new session knows where the work stopped:
# each open OpenSpec change with its tasks done, and the note kept for this repo in ${CLAUDE_PLUGIN_DATA}/handoff/.
# Prints nothing when there is neither.
set -euo pipefail

if root="$("$CLAUDE_PLUGIN_ROOT/bin/kaizen-openspec" --root 2>/dev/null)"; then
  for dir in "$root"/changes/*/; do
    name="$(basename "$dir")"
    [[ -d "$dir" && "$name" != archive ]] || continue
    if [[ -f "$dir/tasks.md" ]]; then
      done="$(grep -cE '^[[:space:]]*- \[x\]' "$dir/tasks.md" || true)"
      total="$(grep -cE '^[[:space:]]*- \[[ x]\]' "$dir/tasks.md" || true)"
      echo "kaizen: open change $name ($done/$total tasks done)"
    else
      echo "kaizen: open change $name"
    fi
  done
fi

# The note is named after the main repo's path: from the project in the workspace's 03_projects/, from the workspace
# elsewhere in it, else from the home directory.
common="$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)" || exit 0
repo="$(dirname "$common")"
case "$repo" in
  */workspace/03_projects/*) key="${repo#*/workspace/03_projects/}" ;;
  */workspace/*) key="workspace/${repo#*/workspace/}" ;;
  "$HOME"/*) key="${repo#"$HOME"/}" ;;
  *) key="${repo#/}" ;;
esac
note="${CLAUDE_PLUGIN_DATA:-/tmp}/handoff/${key//\//-}.md"
if [[ -f "$note" ]]; then echo "kaizen: handoff note $note"; fi
