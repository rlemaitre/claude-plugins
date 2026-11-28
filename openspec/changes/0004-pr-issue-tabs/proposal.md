# Proposal

## Why

Raph reads a branch's PR and the issue behind it in a browser, away from the session, or asks Claude to summarize them.
Change 0003 built the kaizen pane with Docs and Changes and left room for two more tabs. With PR and Issue in the pane,
the PR's state, checks and conversation, and what the issue asks for, sit beside the conversation, from the same CLIs
Raph already uses (`gh`, `linear-cli`), so no token passes through kaizen.

## What Changes

- PR tab: the current branch's pull request from `gh pr view --json`: title, state, link, description, checks, and
  reviews and comments newest first. Diffs stay in the Changes tab.
- Issue tab: the issue being worked on, GitHub (`gh issue view --json`) or Linear (`linear-cli`), with its title,
  state, link, description and comments newest first. Which issue, in this order: the one Raph names
  (`/kaizen show issue RAP-123`, `#42` or a URL); else the issues the PR closes; else the branch (the issue
  `linear-cli context` finds, or a GitHub issue number at the start of the branch name, as in `42-fix-login`).
- Both tabs load once and keep what they fetched; `r` fetches again. A missing CLI, a missing sign-in, no PR or no
  issue each gets one plain line in the tab, never an error.
- `/kaizen show pr` and `/kaizen show issue [ref]` open the pane on those tabs; hotkeys `3` and `4`.

## Capabilities

### New Capabilities

- `pr-tab`: showing the current branch's pull request.
- `issue-tab`: finding and showing the issue being worked on, from GitHub or Linear.

### Modified Capabilities

- `display-pane`: four tabs instead of two, and `/kaizen show pr` and `/kaizen show issue [ref]`.

## Impact

- `plugins/kaizen/hooks/`: new `pr.ts` and `issue.ts` with tests; `pane.ts` (tabs, hotkeys); `register.ts` (`show pr`,
  `show issue`); version `0.7.0`.
- `docs/specs/2026-11-28-harness-design.md` 6.3: Linear through `linear-cli`, and the issue order.
- Needs `gh` and `linear-cli` signed in on the Mac, both installed by the dotfiles. Neither is needed for the other
  tabs.
