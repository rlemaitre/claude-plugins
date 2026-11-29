# pr-tab Specification

## Purpose

Let Raph follow the current branch's pull request (its state, checks and conversation) without leaving the session.

## Requirements

### Requirement: The branch's pull request

The PR tab SHALL show the pull request of the session repo's current branch, read with `gh pr view --json`: its number
and title, its state (open, draft, merged, closed), its link, and its description drawn as Markdown.

#### Scenario: A branch with an open PR

- **GIVEN** the current branch has open PR #12 "feat: add the PR tab"
- **WHEN** Raph opens the PR tab
- **THEN** the tab shows "#12 feat: add the PR tab", its state "open", its link, and its description

### Requirement: Checks

The PR tab SHALL list the PR's checks with each one's name and result (passed, failed, running, skipped), failed ones
first.

#### Scenario: A failing check

- **GIVEN** the PR's checks are `test` failed and `lint` passed
- **WHEN** the PR tab draws
- **THEN** it lists `test` as failed before `lint` as passed

### Requirement: Reviews and comments

The PR tab SHALL list the PR's reviews and comments in one list, newest first, each with its author, its date, a
review's verdict (approved, changes requested, commented), and its text drawn as Markdown.

#### Scenario: A review after a comment

- **GIVEN** the PR has a comment from Monday and a review requesting changes from Tuesday
- **WHEN** the PR tab draws
- **THEN** the review, marked "changes requested", comes before the comment

### Requirement: Loading and refreshing

The PR tab SHALL fetch its data when first drawn, show "Loading…" until it arrives without holding up the pane, keep it
for the session, and fetch it again when Raph presses `r` or the current branch changes.

#### Scenario: Refresh after a push

- **GIVEN** the PR tab shows one passing check
- **WHEN** a new check starts and Raph presses `r`
- **THEN** the tab shows both checks

### Requirement: Nothing to show

The PR tab SHALL say in one line why it shows no PR: the session is not in a git repo, `gh` is not installed or not
signed in, or the branch has no PR.

#### Scenario: A branch without a PR

- **GIVEN** the current branch `wip` has no PR
- **WHEN** Raph opens the PR tab
- **THEN** the tab says "No pull request for branch wip."
