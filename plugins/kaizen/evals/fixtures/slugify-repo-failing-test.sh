#!/usr/bin/env bash
# Eval fixture: the slugify repo plus the failing test a /kaizen:fix run added before Raph's choice.
set -euo pipefail
"$(dirname "$0")/slugify-repo.sh"
printf '%s\n' '' "test('strips accents instead of dropping accented letters', () => {" \
  "  assert.strictEqual(slugify('Été'), 'ete')" '})' >>slugify.test.js
