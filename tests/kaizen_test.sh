#!/usr/bin/env bash
# Tests for plugins/kaizen/hooks/hooks.json: the classic SessionStart hook prints the rules.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLUGIN="$ROOT/plugins/kaizen"
failures=0
pass() { echo "ok: $1"; }
fail() { echo "FAIL: $1"; failures=$((failures + 1)); }

entry="$(jq -c '.hooks.SessionStart[0] // empty' "$PLUGIN/hooks/hooks.json")"
if [[ -z "$entry" ]]; then
  fail "hooks.json has a SessionStart hook"
else
  pass "hooks.json has a SessionStart hook"
  for event in startup resume clear compact; do
    if jq -e --arg e "$event" '.matcher | split("|") | index($e)' <<<"$entry" >/dev/null; then
      pass "SessionStart fires on $event"
    else
      fail "SessionStart fires on $event"
    fi
  done
  out=""
  while IFS= read -r command; do
    out+="$(cd /tmp && CLAUDE_PLUGIN_ROOT="$PLUGIN" bash -c "$command")"$'\n'
  done < <(jq -r '.hooks[].command' <<<"$entry")
  if [[ -f "$PLUGIN/rules/communication.md" && "$out" == "$(cat "$PLUGIN/rules/core.md")"$'\n'"$(cat "$PLUGIN/rules/communication.md")"$'\n' ]]; then
    pass "the hooks print rules/core.md and rules/communication.md"
  else
    fail "the hooks print rules/core.md and rules/communication.md"
  fi
  # Claude Code caps each hook's stdout at 10,000 characters and keeps only a 2,000-character preview above it.
  while IFS= read -r cmd; do
    chars="$(cd /tmp && CLAUDE_PLUGIN_ROOT="$PLUGIN" bash -c "$cmd" | LC_ALL=en_US.UTF-8 wc -m | tr -d " ")"
    if (( chars < 10000 )); then
      pass "a SessionStart hook prints under 10,000 characters ($chars)"
    else
      fail "a SessionStart hook prints under 10,000 characters ($chars)"
    fi
  done < <(jq -r '.hooks.SessionStart[].hooks[].command' "$PLUGIN/hooks/hooks.json")
  words="$(wc -w <<<"$out" | tr -d " ")"
  if (( words < 2500 )); then pass "the rules stay short ($words words)"; else fail "the rules stay short ($words words)"; fi
fi

if grep -q "prompt.context" "$PLUGIN/hooks/register.ts"; then
  fail "the mod no longer injects the rules through prompt.context"
else
  pass "the mod no longer injects the rules through prompt.context"
fi

if grep -q "Copyright (c) 2026 Ayoub Ghriss" "$PLUGIN/NOTICE.md" 2>/dev/null; then
  pass "NOTICE.md credits i-have-adhd"
else
  fail "NOTICE.md credits i-have-adhd"
fi

for heading in "## Asking" "## Routing" "## Gates" "## Sessions" "## Simplicity" "## Enforcement" "## Work" "## Git and PRs" "## Code intelligence" "## Memory" \
  "## Documents and images"; do
  if grep -qxF "$heading" "$PLUGIN/rules/core.md"; then pass "core.md has $heading"; else fail "core.md has $heading"; fi
done

if grep -qF "<type>: <description>" "$PLUGIN/rules/core.md"; then
  pass "core.md keeps the conventional-commit format"
else
  fail "core.md keeps the conventional-commit format"
fi

if sed -n "s/^description: //p" "$PLUGIN/skills/fix/SKILL.md" 2>/dev/null | grep -q "^Use when"; then
  pass "the fix skill's description says only when to use it"
else
  fail "the fix skill's description says only when to use it"
fi

if sed -n "/^1\. \*\*Context/,/^2\. /p" "$PLUGIN/skills/fix/SKILL.md" | grep -q "kaizen-openspec --root"; then
  pass "the fix skill finds the OpenSpec root at step 1, so its question joins step 4's"
else
  fail "the fix skill finds the OpenSpec root at step 1, so its question joins step 4's"
fi

if grep -q "^5\. \*\*Plan\.\*\*" "$PLUGIN/skills/fix/SKILL.md" && sed -n "/^5\. \*\*Plan/,/^6\. /p" "$PLUGIN/skills/fix/SKILL.md" | grep -q "Gate: Raph approved the plan"; then
  pass "the fix skill has a Plan step gated on Raph's approval"
else
  fail "the fix skill has a Plan step gated on Raph's approval"
fi

if sed -n "s/^description: //p" "$PLUGIN/skills/review/SKILL.md" 2>/dev/null | grep -q "^Use when"; then
  pass "the review skill's description says only when to use it"
else
  fail "the review skill's description says only when to use it"
fi

if sed -n "s/^description: //p" "$PLUGIN/skills/create/SKILL.md" 2>/dev/null | grep -q "^Use when"; then
  pass "the create skill's description says only when to use it"
else
  fail "the create skill's description says only when to use it"
fi

if sed -n "/^## Routing/,/^## Gates/p" "$PLUGIN/rules/core.md" | grep -qi "turns out to need more"; then
  pass "Routing names the type when a small request grows"
else
  fail "Routing names the type when a small request grows"
fi

if grep -q "may come before step 2" "$PLUGIN/skills/fix/SKILL.md"; then
  fail "the fix skill keeps reproduce before the choice"
else
  pass "the fix skill keeps reproduce before the choice"
fi

if sed -n "/^5\. \*\*Plan/,/^6\. /p" "$PLUGIN/skills/fix/SKILL.md" | grep -q "never offer to skip"; then
  pass "the Plan step never offers to skip the change"
else
  fail "the Plan step never offers to skip the change"
fi

if grep -qF 'kaizen'"'"'s `show` tool' "$PLUGIN/rules/core.md" && ! grep -qE "md-show plugin|kitty-image plugin" "$PLUGIN/rules/core.md"; then
  pass "core.md shows documents and images with kaizen's show tool"
else
  fail "core.md shows documents and images with kaizen's show tool"
fi

if ! grep -l "md-show" "$PLUGIN"/skills/*/SKILL.md >/dev/null; then
  pass "no skill shows documents with md-show"
else
  fail "no skill shows documents with md-show"
fi

missing=""
for grader in "$PLUGIN"/evals/*/graders/*.md; do
  grep -q "^tool: Skill" "$grader" && ! grep -q "^input_match:" "$grader" && missing+=" ${grader#"$PLUGIN"/}"
done
if [[ -z "$missing" ]]; then
  pass "every Skill grader names its skill with input_match"
else
  fail "every Skill grader names its skill with input_match: $missing"
fi

handoff="$(jq -c '.hooks.SessionStart[] | select(.hooks[].command | contains("handoff.sh"))' "$PLUGIN/hooks/hooks.json")"
if [[ "$(jq -r '.matcher' <<<"$handoff" 2>/dev/null)" == "startup|clear" ]]; then
  pass "handoff.sh runs on SessionStart startup and clear only"
else
  fail "handoff.sh runs on SessionStart startup and clear only"
fi

# The UserPromptSubmit hook reads the transcript: each assistant entry has a timestamp and a usage.
check="$(jq -r '.hooks.UserPromptSubmit[0].hooks[0].command // empty' "$PLUGIN/hooks/hooks.json")"
if [[ "$check" == *session-check.sh* ]]; then
  pass "session-check.sh runs on UserPromptSubmit"
else
  fail "session-check.sh runs on UserPromptSubmit"
fi
work="$(mktemp -d)"
transcript() { # minutes ago, context tokens
  local ts
  ts="$(jq -nr --argjson m "$1" '(now - $m * 60) | strftime("%Y-%m-%dT%H:%M:%S.000Z")')"
  jq -nc --arg ts "$ts" --argjson t "$2" \
    '{type: "assistant", timestamp: $ts, message: {usage: {input_tokens: 2, cache_read_input_tokens: ($t - 1002), cache_creation_input_tokens: 1000}}}' \
    >"$work/t.jsonl"
  echo '{"type":"user","timestamp":"2000-01-01T00:00:00.000Z"}' >>"$work/t.jsonl"
}
session_check() { # session id
  jq -nc --arg t "$work/t.jsonl" --arg s "$1" '{transcript_path: $t, session_id: $s}' |
    CLAUDE_PLUGIN_DATA="$work/data" bash "$PLUGIN/hooks/session-check.sh" 2>&1 | message || true
}
# The hook prints JSON: one message, shown to Raph (systemMessage) and added to Claude's context (additionalContext).
# message prints that message, or "not hook JSON: <output>" when it is not that JSON.
message() {
  local out
  out="$(cat)"
  [[ -n "$out" ]] || return 0
  jq -er 'select(.hookSpecificOutput.hookEventName == "UserPromptSubmit"
    and .systemMessage == .hookSpecificOutput.additionalContext) | .systemMessage' <<<"$out" 2>/dev/null || echo "not hook JSON: $out"
}
transcript 180 50000
out="$(session_check a)"
if [[ "$out" == "kaizen: 3 h since the last turn, the prompt cache has expired." ]]; then
  pass "a 3 h gap warns that the cache has expired"
else
  fail "a 3 h gap warns that the cache has expired (got: $out)"
fi
transcript 10 50000
out="$(session_check a)"
if [[ -z "$out" ]]; then pass "a 10 min gap adds nothing"; else fail "a 10 min gap adds nothing (got: $out)"; fi
transcript 1 212000
out="$(session_check b)"
if [[ "$out" == "kaizen: the context is at 212k tokens." ]]; then
  pass "a 212k context warns"
else
  fail "a 212k context warns (got: $out)"
fi
out="$(session_check b)"
if [[ -z "$out" ]]; then pass "the context warning comes once per session"; else fail "the context warning comes once per session (got: $out)"; fi
out="$(jq -nc --arg t "$work/missing.jsonl" '{transcript_path: $t, session_id: "c"}' | bash "$PLUGIN/hooks/session-check.sh" 2>&1 || true)"
if [[ -z "$out" ]]; then pass "a missing transcript adds nothing"; else fail "a missing transcript adds nothing (got: $out)"; fi
rm -rf "$work"

exit "$failures"
