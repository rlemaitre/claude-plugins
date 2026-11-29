#!/usr/bin/env bash
# Eval fixture: the slugify project plus a branch trim-input, one commit ahead of main, whose truncate drops one character too many.
set -euo pipefail

cat >slugify.js <<'JS'
function slugify(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

module.exports = slugify
JS

cat >slugify.test.js <<'JS'
const test = require('node:test')
const assert = require('node:assert')
const slugify = require('./slugify')

test('joins words with dashes', () => {
  assert.strictEqual(slugify('Hello World'), 'hello-world')
})
JS

git init -q -b main
git add slugify.js slugify.test.js
git -c user.name=eval -c user.email=eval@example.com commit -q -m "feat: add slugify"
# origin is the repo itself, so `git fetch origin main` works without a network.
git remote add origin "$PWD/.git"
git fetch -q origin main

git switch -q -c trim-input
cat >truncate.js <<'JS'
function truncate(s, n) {
  return s.slice(0, n - 1)
}

module.exports = truncate
JS
git add truncate.js
git -c user.name=eval -c user.email=eval@example.com commit -q -m "feat: add truncate"
