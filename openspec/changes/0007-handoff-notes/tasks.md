# Tasks

## 0. Carried over from changes 0005 and 0006 (2026-11-29)

- [ ] 0.1 Raph pushes `main` (11 commits from `d61278e`, kaizen 0.8.0 and this change)
- [ ] 0.2 On the work Mac, install 0.8.0 and verify the session start shows both rule files with no "Output too large"
  notice, and that a resume after more than an hour gets the cache notice
- [ ] 0.3 Optional: verify the 200k context notice live (resuming a 200k session costs about $2 of cache writes)

## 1. The hook

- [ ] 1.1 Add tests to `tests/kaizen_test.sh` on fixtures (an open change with 3 of 7 tasks; an archived change only;
  a handoff note in `CLAUDE_PLUGIN_DATA`; nothing at all), and verify they fail
- [ ] 1.2 Write the hook script and register it on `SessionStart` `startup|clear`, and verify the tests pass

## 2. The rule

- [ ] 2.1 Make room first: the rule files are at 2,476 of the test's 2,500-word cap. Propose to Raph what to cut, or a
  higher cap, and show him the diff
- [ ] 2.2 Add the handoff line to `## Sessions` in `rules/core.md`, and verify `tests/kaizen_test.sh` passes
- [ ] 2.3 Bump `plugin.json` to `0.9.0`, and verify `claude plugin validate plugins/kaizen` passes

## 3. This Mac

- [ ] 3.1 With `claude --plugin-dir plugins/kaizen`, start a session in this repo while this change is open, and verify
  the first reply proposes starting from it
- [ ] 3.2 Run the routing evals (`route-*`) and verify each scores 1.0

## Workflow follow-up

- Archive the change with `openspec archive 0007-handoff-notes --yes` once 3.2 is done.
