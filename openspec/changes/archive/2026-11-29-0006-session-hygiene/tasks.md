# Tasks

## 1. The hook

- [x] 1.1 Add transcript fixtures and tests to `tests/kaizen_test.sh` (3 h idle warns; 10 min idle is silent; 212k
  context warns once per session; a missing transcript is silent; the hook is registered on `UserPromptSubmit`), and
  verify they fail
- [x] 1.2 Write `hooks/session-check.sh` and register it in `hooks/hooks.json`, and verify `tests/kaizen_test.sh`
  passes

## 2. The rule

- [x] 2.1 Add `## Sessions` to `rules/core.md` (the text Raph approved on 2026-11-29), with a test for the heading;
  verify every `SessionStart` hook stays under 10,000 characters
- [x] 2.2 Bump `plugin.json` to `0.8.0`, and verify `claude plugin validate plugins/kaizen` passes

## 3. This Mac

- [x] 3.1 With `claude --plugin-dir plugins/kaizen`, resume a session whose last turn is more than an hour old, and
  verify the reply gets the kaizen notice and proposes a new session. A fork (`--fork-session`) gets no notice: its
  transcript file does not exist yet when `UserPromptSubmit` runs (known gap)
- [x] 3.2 Run the routing evals (`route-*`) and verify each scores 1.0

## Workflow follow-up

- Archive the change with `openspec archive 0006-session-hygiene --yes` once 3.2 is done.
