#!/usr/bin/env bash
# Eval fixture: a site whose resume links a project to its GitHub repo; the project has no page on the site.
set -euo pipefail
mkdir -p src/content/projects
printf '%s\n' '---' 'title: Alpha' 'repo: https://github.com/acme/alpha' '---' '' 'Alpha is a small CLI.' \
  >src/content/projects/alpha.md
printf '%s\n' 'projects:' '  - name: Alpha' '    url: https://acme.dev/projects/alpha/' '  - name: Widget' \
  '    url: https://github.com/acme/widget' >src/content/resume.yaml
git init -q
git add src
git -c user.name=eval -c user.email=eval@example.com commit -q -m "feat: add site content"
