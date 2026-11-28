#!/usr/bin/env bash
# Tests for plugins/kaizen/bin/kaizen-change-id: the next NNNN-<slug> change id of a project.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN="$ROOT/plugins/kaizen/bin/kaizen-change-id"
TMP="$(cd "$(mktemp -d)" && pwd -P)"; trap 'rm -rf "$TMP"' EXIT
failures=0
pass() { echo "ok: $1"; }
fail() { echo "FAIL: $1"; failures=$((failures + 1)); }
same() { if [[ "$2" == "$3" ]]; then pass "$1"; else fail "$1: expected [$2], got [$3]"; fi; }

R="$TMP/proj/repo"; mkdir -p "$R/openspec/changes/archive"; git -C "$R" init -q
# kaizen-change-id finds the root through kaizen-openspec, beside it in bin/.
run() { (cd "$R" && PATH="$(dirname "$BIN"):$PATH" "$BIN" "$@" 2>&1; echo "exit=$?"); }

same "the first change is 0001" "0001-add-login
exit=0" "$(run add-login)"

mkdir -p "$R/openspec/changes/archive/2026-11-28-0001-a" "$R/openspec/changes/0002-b"
same "next after an archived 0001 and an active 0002 is 0003" "0003-c
exit=0" "$(run c)"

rm -r "$R/openspec/changes/0002-b"
mkdir -p "$R/openspec/changes/archive/2026-11-29-0002-b"
same "a number is not reused after an archive" "0003-d
exit=0" "$(run d)"

out="$(run Add_Login)"
same "a slug that is not kebab-case is refused" "exit=2" "$(tail -1 <<<"$out")"

same "works under macOS bash 3.2" "0003-e
exit=0" "$(cd "$R" && PATH="$(dirname "$BIN"):$PATH" /bin/bash "$BIN" e 2>&1; echo "exit=$?")"

exit "$failures"
