# Design

## Context

See proposal.md. Change 0003 built the pane (`hooks/pane.ts`): a tab row, a body per tab, state in module variables,
redraws through `$.ui.invalidate('ui.render')`. The Changes tab (`hooks/changes.ts`) already knows the session's repo
root from `git rev-parse --show-toplevel`. `gh` and `linear-cli` are installed by the dotfiles and signed in on this
Mac. `linear-cli context --output json` prints `{ branch, found, issue_id }`: `issue_id` is a guess from the branch name
even when `found` is false, so only `found: true` counts.

## Goals / Non-Goals

**Goals:** the PR and Issue tabs, `/kaizen show pr` and `/kaizen show issue [ref]`, tested with `claude-code/testing`
and stubbed `process.run`.

**Non-Goals:** acting on a PR or an issue from the pane (merge, comment, change state); PR diffs (the Changes tab has
the session's); a `show` tool argument for PRs or issues (Claude reads them with the CLIs itself); several issues at
once; GitHub Enterprise or Linear workspaces other than the CLIs' defaults.

## Decisions

- **Two modules, `pr.ts` and `issue.ts`,** each with a `render…($, e)` like `renderChanges`, and their own cached data.
  `pane.ts` gains the two tabs (hotkeys `3`, `4`, keys `tab-pr`, `tab-issue`) and a `Refresh` button (hotkey `r`) on
  those tabs.
- **CLIs through `sh -c` with the PATH from `docs.ts`** (exported from there), so `gh` (Homebrew) and `linear-cli`
  (mise) are found in a session launched from the GUI; run in the repo root (`cwd`), timeout 20 s.
- **Fetch out of the draw.** A draw never waits on the network: the first draw starts the fetch and shows "Loading…";
  the fetch stores its result (data or a one-line reason) and calls `invalidate`. The data is kept with the branch it
  was read on; each draw reads the branch (`git rev-parse --abbrev-ref HEAD`, local and fast) and fetches again when it
  changed. `r` drops the data and fetches again. One fetch at a time per tab.
- **PR fields:** `gh pr view --json number,title,state,isDraft,url,body,statusCheckRollup,reviews,comments,
  closingIssuesReferences`. A check is a `CheckRun` (`name`, `status`, `conclusion`) or a `StatusContext` (`context`,
  `state`); both map to passed, failed, running or skipped. Reviews (`author.login`, `state`, `body`, `submittedAt`)
  and comments (`author.login`, `body`, `createdAt`) merge into one list sorted by date, newest first; a review with an
  empty body still shows its verdict.
- **Reasons, from the CLI's exit:** `gh` not found (exit 127 from `sh`) → "gh is not installed."; `gh auth status`
  failing → "gh is not signed in: run `gh auth login`."; `gh pr view` saying no pull request → "No pull request for
  branch <b>.". The same shape for `linear-cli` ("run `linear-cli auth login`").
- **Issue refs:** `/^#?(\d+)$/` or `github.com/<o>/<r>/issues/<n>` → GitHub; `/^[A-Z][A-Z0-9]*-\d+$/` or
  `linear.app/<ws>/issue/<ID>/…` → Linear; anything else is refused with the forms it takes. A GitHub URL from another
  repo is read with `gh issue view <url>`.
- **Issue order** as the spec says; the PR's `closingIssuesReferences` come from the PR tab's data (fetched for it when
  the PR tab has not been drawn), so the two tabs never disagree. A branch number is taken only from the start of the
  branch name (`42-fix-login`, `42/fix`), not from anywhere in it.
- **Issue fields:** GitHub `gh issue view <n> --json number,title,state,url,body,comments`; Linear `linear-cli issues
  get <ID> --output json` (`identifier`, `title`, `state.name`, `url`, `description`) and `linear-cli comments list
  <ID> --output json`. Comments newest first.
- **`/kaizen show issue <ref>`** sets the named issue for the session (it wins until another is named) and opens the
  Issue tab; `/kaizen show issue` alone opens it on the current choice.

## Risks / Trade-offs

- [`linear-cli comments list` output shape is not checked yet] → task 1 records it from a real call before the tests.
- [`linear-cli context` with `found: true` is not checked yet: no Linear branch here] → the same task creates one
  with a branch named after a test issue.
- [A PR with hundreds of comments makes a long tab] → the engine scrolls the pane; no cap until it hurts.
- [The data goes stale while the tab is open] → `r` and the branch check; no polling, which would spend API calls.
