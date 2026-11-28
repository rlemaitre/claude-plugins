#!/usr/bin/env bash
# Tests for plugins/kaizen/bin/kaizen-project: the project files, nearest up the tree, root first.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN="$ROOT/plugins/kaizen/bin/kaizen-project"
TMP="$(cd "$(mktemp -d)" && pwd -P)"; trap 'rm -rf "$TMP"' EXIT
failures=0
pass() { echo "ok: $1"; }
fail() { echo "FAIL: $1"; failures=$((failures + 1)); }
same() { if [[ "$2" == "$3" ]]; then pass "$1"; else fail "$1: expected [$2], got [$3]"; fi; }

project() { mkdir -p "$1/.claude" && printf '%s\n' "$2" >"$1/.claude/kaizen.md"; }

R="$TMP/repo"; mkdir -p "$R/packages/api/src" "$R/packages/web"; git -C "$R" init -q
out="$(cd "$R/packages/api/src" && "$BIN" 2>&1; echo "exit=$?")"
same "no project file prints nothing and exits 0" "exit=0" "$out"

project "$R" "## Done
mise run check"
same "root file only" "# .claude/kaizen.md
## Done
mise run check" "$("$BIN" "$R")"

project "$R/packages/api" "## Deploy
staging"
project "$R/packages/web" "## Deploy
vercel"
out="$(cd "$R/packages/api/src" && "$BIN")"
same "nested: root first, then the package" "# .claude/kaizen.md
## Done
mise run check
# packages/api/.claude/kaizen.md
## Deploy
staging" "$out"
if grep -q vercel <<<"$out"; then fail "a sibling package is not read"; else pass "a sibling package is not read"; fi

same "works under macOS bash 3.2" "# .claude/kaizen.md
## Done
mise run check" "$(cd "$R" && /bin/bash "$BIN" 2>&1)"

N="$TMP/plain/child"; mkdir -p "$N"
project "$TMP/plain" "## Done
parent"
project "$N" "## Done
child"
same "outside a git repo, only the current directory" "# .claude/kaizen.md
## Done
child" "$(cd "$N" && "$BIN")"

exit "$failures"
