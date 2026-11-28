#!/usr/bin/env bash
# Eval fixture: a tiny Node project whose slugify drops accented letters (slugify("Été") returns "t").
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

git init -q
git add slugify.js slugify.test.js
git -c user.name=eval -c user.email=eval@example.com commit -q -m "feat: add slugify"
