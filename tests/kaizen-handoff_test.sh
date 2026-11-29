#!/usr/bin/env bash
# Tests for plugins/kaizen/hooks/handoff.sh: the lines it prints at session start for open changes and handoff notes.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
HOOK="$ROOT/plugins/kaizen/hooks/handoff.sh"
TMP="$(cd "$(mktemp -d)" && pwd -P)"; trap 'rm -rf "$TMP"' EXIT
failures=0
pass() { echo "ok: $1"; }
fail() { echo "FAIL: $1"; failures=$((failures + 1)); }
same() { if [[ "$2" == "$3" ]]; then pass "$1"; else fail "$1: expected [$2], got [$3]"; fi; }

# A fake home: repos inside the workspace's projects, at the workspace's top, and elsewhere in the home.
export HOME="$TMP/home"
export CLAUDE_PLUGIN_DATA="$TMP/data"
# The hook prints JSON: one message, shown to Raph (systemMessage) and added to Claude's context (additionalContext).
# run prints that message, or "not hook JSON: <output>" when it is not that JSON.
run() {
  local out
  out="$(cd "$1" && CLAUDE_PLUGIN_ROOT="$ROOT/plugins/kaizen" bash "$HOOK" </dev/null 2>&1)"
  [[ -n "$out" ]] || return 0
  jq -er 'select(.hookSpecificOutput.hookEventName == "SessionStart"
    and .systemMessage == .hookSpecificOutput.additionalContext) | .systemMessage' <<<"$out" 2>/dev/null || echo "not hook JSON: $out"
}
make_repo() { mkdir -p "$1/src"; git -C "$1" init -q; }
tasks() { # dir, done, open
  mkdir -p "$1"
  for _ in $(seq "$2"); do echo "- [x] a task"; done >"$1/tasks.md"
  for _ in $(seq "$3"); do echo "  - [ ] a task"; done >>"$1/tasks.md"
}

repo="$HOME/Developer/workspace/03_projects/acme/repo"
make_repo "$repo"
same "a repo with no change and no note prints nothing" "" "$(run "$repo/src")"

tasks "$repo/openspec/changes/archive/2026-11-01-0001-old" 2 0
same "an archived change prints nothing" "" "$(run "$repo/src")"

tasks "$repo/openspec/changes/0007-handoff-notes" 3 4
same "an open change prints its tasks done" "kaizen: open change 0007-handoff-notes (3/7 tasks done)" "$(run "$repo/src")"

mkdir -p "$CLAUDE_PLUGIN_DATA/handoff"
echo "left to do" >"$CLAUDE_PLUGIN_DATA/handoff/acme-repo.md"
same "a project repo's note is named from the project down" "kaizen: open change 0007-handoff-notes (3/7 tasks done)
kaizen: handoff note $CLAUDE_PLUGIN_DATA/handoff/acme-repo.md" "$(run "$repo/src")"

top="$HOME/Developer/workspace/notes"
make_repo "$top"
echo "left to do" >"$CLAUDE_PLUGIN_DATA/handoff/workspace-notes.md"
same "a workspace repo's note is named from the workspace down" \
  "kaizen: handoff note $CLAUDE_PLUGIN_DATA/handoff/workspace-notes.md" "$(run "$top")"

other="$HOME/code/tool"
make_repo "$other"
echo "left to do" >"$CLAUDE_PLUGIN_DATA/handoff/code-tool.md"
same "another repo's note is named from the home down" \
  "kaizen: handoff note $CLAUDE_PLUGIN_DATA/handoff/code-tool.md" "$(run "$other/src")"

git -C "$other" -c user.name=t -c user.email=t@e commit -q --allow-empty -m init
git -C "$other" worktree add -q "$other/.claude/worktrees/x" 2>/dev/null
same "a worktree uses its main repo's note" \
  "kaizen: handoff note $CLAUDE_PLUGIN_DATA/handoff/code-tool.md" "$(run "$other/.claude/worktrees/x")"

same "outside git, nothing" "" "$(run "$TMP")"

exit "$failures"
