#!/usr/bin/env bash
# Eval fixture: the slugify repo plus the changes the recorded run made (workspace.patch, written by
# ../fixtures/record-history.sh beside history.jsonl).
set -euo pipefail
here="$(dirname "$0")"
"$here/../fixtures/slugify-repo.sh"
git apply "$here/workspace.patch"
