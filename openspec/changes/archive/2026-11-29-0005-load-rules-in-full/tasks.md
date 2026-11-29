# Tasks

## 1. Load the rules in full

- [x] 1.1 Add to `tests/kaizen_test.sh` a check that each `SessionStart` hook prints fewer than 10,000 characters, and
  verify it fails (14,005)
- [x] 1.2 Split the hook into one command per rule file in `hooks/hooks.json`, and verify `tests/kaizen_test.sh` passes

## 2. Trim the rules

- [x] 2.1 Trim `rules/core.md` and `rules/communication.md` per proposal.md, show Raph the diff, and verify
  `tests/kaizen_test.sh` passes. Reverted: it saved about 240 tokens and dropped `route-skips-one-line-edit` from 6/7
  to 1/9 passing runs
- [x] 2.2 Bump `plugin.json` to `0.7.1`, and verify `claude plugin validate plugins/kaizen` passes

## 3. This Mac

- [x] 3.1 In a session started with `claude --plugin-dir plugins/kaizen`, verify the start shows both rule files in
  full with no "Output too large" notice, also after `/compact`
- [x] 3.2 Clarify the `route-skips-one-line-edit` judge: an offer to commit after the fix passes, a proposal or
  question before the edit fails
- [x] 3.3 Run the routing evals (`route-*`) and verify each scores 1.0

## Workflow follow-up

- Archive the change with `openspec archive 0005-load-rules-in-full --yes` once 3.3 is done.
