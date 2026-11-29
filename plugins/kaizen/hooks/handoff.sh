#!/usr/bin/env bash
# SessionStart (startup, clear): one line per handoff note, so a new session knows where the work stopped: each open
# OpenSpec change with its tasks done, and the note kept for this repo in ${CLAUDE_PLUGIN_DATA}/handoff/. Prints them
# as hook JSON, shown to Raph (systemMessage) and added to the context; plain stdout would reach the model only.
# Prints nothing when there is neither.
set -euo pipefail
lines=()

if root="$("$CLAUDE_PLUGIN_ROOT/bin/kaizen-openspec" --root 2>/dev/null)"; then
  for dir in "$root"/changes/*/; do
    name="$(basename "$dir")"
    [[ -d "$dir" && "$name" != archive ]] || continue
    if [[ -f "$dir/tasks.md" ]]; then
      done="$(grep -cE '^[[:space:]]*- \[x\]' "$dir/tasks.md" || true)"
      total="$(grep -cE '^[[:space:]]*- \[[ x]\]' "$dir/tasks.md" || true)"
      lines+=("kaizen: open change $name ($done/$total tasks done)")
    else
      lines+=("kaizen: open change $name")
    fi
  done
fi

# The note is named after the main repo's path: from the project in the workspace's 03_projects/, from the workspace
# elsewhere in it, else from the home directory.
if common="$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)"; then
  repo="$(dirname "$common")"
  case "$repo" in
    */workspace/03_projects/*) key="${repo#*/workspace/03_projects/}" ;;
    */workspace/*) key="workspace/${repo#*/workspace/}" ;;
    "$HOME"/*) key="${repo#"$HOME"/}" ;;
    *) key="${repo#/}" ;;
  esac
  note="${CLAUDE_PLUGIN_DATA:-/tmp}/handoff/${key//\//-}.md"
  if [[ -f "$note" ]]; then lines+=("kaizen: handoff note $note"); fi
fi

(( ${#lines[@]} )) || exit 0
printf '%s\n' "${lines[@]}" | jq -Rsc 'rtrimstr("\n") as $m
  | {systemMessage: $m, hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $m}}'
