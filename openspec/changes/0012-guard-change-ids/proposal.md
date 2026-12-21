# Proposal

## Why

On 2026-12-21, a project store held three active changes numbered `0003`, while `0003` was already taken in its
archive. `kaizen-change-id` would have given `0004`, `0005` and `0006`: the sessions picked the numbers by hand and
passed them to `openspec new change`. The skills say to use
`kaizen-change-id`, but nothing enforces it.

## What Changes

- `kaizen-openspec new change <id>` refuses, with exit 2, an id other than the one `kaizen-change-id <slug>` returns
  for the id's slug: a reused or skipped number, or an id with no `NNNN-` prefix. The message names the expected id.
- Other `kaizen-openspec` commands are unchanged.

Rejected: a `PreToolUse` hook on Bash that also catches a direct `openspec` call (it parses shell commands, which is
fragile with pipes and variables); worth adding only if duplicates show up again.

## Capabilities

### Modified Capabilities

- `change-ids`: the number is checked when a change is created, not only computed.

## Impact

- `plugins/kaizen/bin/kaizen-openspec`, `tests/kaizen-openspec_test.sh`;
  version `0.12.1`.
