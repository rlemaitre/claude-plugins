#!/usr/bin/env bash
# Tests for plugins/kaizen/bin/kaizen-openspec: which OpenSpec root a project uses, with a fake openspec on PATH.
# shellcheck disable=SC2016 # the fake openspec is written with a single-quoted body on purpose
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN="$ROOT/plugins/kaizen/bin/kaizen-openspec"
TMP="$(cd "$(mktemp -d)" && pwd -P)"; trap 'rm -rf "$TMP"' EXIT
failures=0
pass() { echo "ok: $1"; }
fail() { echo "FAIL: $1"; failures=$((failures + 1)); }
same() { if [[ "$2" == "$3" ]]; then pass "$1"; else fail "$1: expected [$2], got [$3]"; fi; }

mkdir -p "$TMP/fake"
printf '%s\n' '#!/usr/bin/env bash' 'echo "openspec $*"' >"$TMP/fake/openspec"
chmod +x "$TMP/fake/openspec"
# kaizen-openspec finds kaizen-change-id beside it in bin/, as the plugin puts bin/ on PATH.
run() { (cd "$1" && shift && PATH="$TMP/fake:$(dirname "$BIN"):$PATH" "$BIN" "$@" 2>&1; echo "exit=$?"); }

# A project folder holding repo/ (a git repo) and, sometimes, 02_notes/openspec/.
make_project() { mkdir -p "$TMP/$1/repo/src"; git -C "$TMP/$1/repo" init -q; }

make_project inrepo; mkdir -p "$TMP/inrepo/repo/openspec"
same "a repo with openspec/ runs openspec as is" "openspec list --specs
exit=0" "$(run "$TMP/inrepo/repo/src" list --specs)"
same "--root prints the repo's openspec/" "$TMP/inrepo/repo/openspec
exit=0" "$(run "$TMP/inrepo/repo/src" --root)"

same "works under macOS bash 3.2" "openspec list
exit=0" "$(cd "$TMP/inrepo/repo" && PATH="$TMP/fake:$PATH" /bin/bash "$BIN" list 2>&1; echo "exit=$?")"

# A store as `openspec store setup --path 02_notes/openspec` lays it out: its root is the inner openspec/.
make_project acme; mkdir -p "$TMP/acme/02_notes/openspec/openspec/changes" "$TMP/acme/02_notes/openspec/.openspec-store"
same "no openspec/ but a project store adds --store <project>" "openspec new change 0001-a --store acme
exit=0" "$(run "$TMP/acme/repo/src" new change 0001-a)"
same "--root prints the project store's inner openspec/" "$TMP/acme/02_notes/openspec/openspec
exit=0" "$(run "$TMP/acme/repo" --root)"

git -C "$TMP/acme/repo" -c user.name=t -c user.email=t@e commit -q --allow-empty -m init
git -C "$TMP/acme/repo" worktree add -q "$TMP/acme/repo/.claude/worktrees/x" 2>/dev/null
same "a worktree of a store project still finds the store" "openspec list --store acme
exit=0" "$(run "$TMP/acme/repo/.claude/worktrees/x" list)"

make_project bare
out="$(run "$TMP/bare/repo" list)"
same "neither exits 3" "exit=3" "$(tail -1 <<<"$out")"
if grep -q "no OpenSpec root" <<<"$out"; then pass "neither says why"; else fail "neither says why: $out"; fi

# new change only takes the id kaizen-change-id would give.
make_project ids; mkdir -p "$TMP/ids/repo/openspec/changes/archive/2026-12-09-0003-a" "$TMP/ids/repo/openspec/changes/0002-b"
same "new change with the next id runs openspec" "openspec new change 0004-c
exit=0" "$(run "$TMP/ids/repo" new change 0004-c)"

out="$(run "$TMP/ids/repo" new change 0003-c)"
same "new change with a number taken in the archive exits 2" "exit=2" "$(tail -1 <<<"$out")"
if grep -q "0004-c" <<<"$out"; then pass "the refusal names the expected id"; else fail "the refusal names the expected id: $out"; fi
if grep -q "^openspec" <<<"$out"; then fail "a refused id does not run openspec: $out"; else pass "a refused id does not run openspec"; fi

out="$(run "$TMP/ids/repo" new change c)"
same "new change with no number exits 2" "exit=2" "$(tail -1 <<<"$out")"
if grep -q "^openspec" <<<"$out"; then fail "an id with no number does not run openspec: $out"; else pass "an id with no number does not run openspec"; fi

same "other new commands are not checked" "openspec new spec 0001-x
exit=0" "$(run "$TMP/ids/repo" new spec 0001-x)"

exit "$failures"
