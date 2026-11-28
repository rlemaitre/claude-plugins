#!/usr/bin/env bash
# Eval fixture: a README with one typo ("recieve").
set -euo pipefail
printf '%s\n' '# Widget' '' 'Widget lets you recieve webhooks and replay them.' >README.md
git init -q
git add README.md
git -c user.name=eval -c user.email=eval@example.com commit -q -m "docs: add README"
