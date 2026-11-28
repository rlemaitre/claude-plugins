# Tasks

## 1. Real CLI shapes

- [ ] 1.1 Record, from real calls on this Mac, the JSON of `gh pr view` (a PR with checks, a review and a comment),
  `gh issue view`, `linear-cli issues get`, `linear-cli comments list`, and `linear-cli context` on a branch named
  after a Linear issue (`found: true`), and the exit and output of each CLI when it is missing, signed out, or finds
  nothing; keep trimmed copies as test fixtures

## 2. PR tab

- [ ] 2.1 Write tests (stubbed `process.run`, `$.ui.mount`): pressing `3` opens PR and marks it open; the tab shows
  number, title, state, link and description; checks list failed first; reviews and comments merge newest first with
  verdicts; the first draw shows "Loading…" and returns before `gh` answers; `r` fetches again; a branch change fetches
  again; no repo, no `gh`, signed out and no PR each give their one line; `/kaizen show pr` opens the tab; and verify
  they fail
- [ ] 2.2 Implement `pr.ts`, the tab and `show pr`, and verify the tests, the type-check and `claude plugin validate`
  pass

## 3. Issue tab

- [ ] 3.1 Write tests: refs parse (`#42`, `42`, `RAP-123`, GitHub and Linear URLs) and a bad ref is refused with the
  forms; a named issue wins over the PR's closing issue; the PR's closing issue wins over the branch; `linear-cli
  context` with `found: true` is used and `found: false` is not; a branch `42-fix-login` gives #42 and `fix-42` gives
  nothing; a GitHub and a Linear issue draw with comments newest first; "Loading…" without waiting; `r` and naming
  another issue fetch again; nothing found, missing CLI, signed out and unknown issue each give their one line;
  pressing `4` and `/kaizen show issue <ref>` open the tab; and verify they fail
- [ ] 3.2 Implement `issue.ts`, the tab and `show issue`, and verify the tests pass

## 4. Design and version

- [ ] 4.1 Update the design document's 6.3 (Linear through `linear-cli`, the issue order), the `/kaizen` argument hint,
  bump `plugin.json` to `0.7.0`, and verify `tests/kaizen_test.sh` and `openspec validate --all --strict` pass

## 5. This Mac

- [ ] 5.1 In a session started with `claude --plugin-dir plugins/kaizen`, verify: the PR tab shows a real PR with its
  checks and conversation; the Issue tab finds a GitHub issue through a PR's closing reference and a Linear issue
  through the branch; `/kaizen show issue <ref>` switches issue; `r` refreshes; a branch without a PR says so; record it
  in the design document's section 11

## Workflow follow-up

- Archive the change with `openspec archive 0004-pr-issue-tabs --yes` once 5.1 is done.
