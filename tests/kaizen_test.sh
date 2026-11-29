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

for heading in "## Asking" "## Routing" "## Gates" "## Simplicity" "## Enforcement" "## Work" "## Git and PRs" "## Code intelligence" "## Memory" \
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

exit "$failures"
