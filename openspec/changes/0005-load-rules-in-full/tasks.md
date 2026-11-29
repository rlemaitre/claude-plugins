# Tasks

## 1. Load the rules in full

- [x] 1.1 Add to `tests/kaizen_test.sh` a check that each `SessionStart` hook prints fewer than 10,000 characters, and
  verify it fails (14,005)
- [ ] 1.2 Split the hook into one command per rule file in `hooks/hooks.json`, and verify `tests/kaizen_test.sh` passes

## 2. Trim the rules

- [ ] 2.1 Trim `rules/core.md` and `rules/communication.md` per proposal.md, show Raph the diff, and verify
  `tests/kaizen_test.sh` passes
- [ ] 2.2 Bump `plugin.json` to `0.7.1`, and verify `claude plugin validate plugins/kaizen` passes

## 3. This Mac

- [ ] 3.1 In a session started with `claude --plugin-dir plugins/kaizen`, verify the start shows both rule files in
  full with no "Output too large" notice, also after `/compact`
- [ ] 3.2 Run the routing evals (`route-*`) and verify each scores 1.0
