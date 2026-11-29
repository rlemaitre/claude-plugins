# issue-tab Specification

## Purpose

Let Raph read the issue behind the work, from GitHub or Linear, beside the conversation.

## Requirements

### Requirement: Which issue

The Issue tab SHALL show one issue, chosen in this order: the issue Raph named with `/kaizen show issue <ref>`; else
the first issue the current branch's PR closes (`closingIssuesReferences`); else the branch's issue, the one
`linear-cli context` finds, or the GitHub issue whose number starts the branch name (`42-fix-login`). A `ref` is a
Linear identifier (`RAP-123`), a GitHub number (`#42` or `42`), or a GitHub or Linear issue URL.

#### Scenario: The PR closes an issue

- **GIVEN** no issue was named and the branch's PR closes #42
- **WHEN** Raph opens the Issue tab
- **THEN** the tab shows GitHub issue #42

#### Scenario: A Linear branch

- **GIVEN** no issue was named, the branch has no PR, and `linear-cli context` finds RAP-123 for the branch
- **WHEN** Raph opens the Issue tab
- **THEN** the tab shows Linear issue RAP-123

#### Scenario: A named issue wins

- **GIVEN** the branch's PR closes #42
- **WHEN** Raph runs `/kaizen show issue #7`
- **THEN** the tab shows GitHub issue #7

### Requirement: The issue

The Issue tab SHALL show the issue's identifier and title, its state, its link, its description drawn as Markdown,
and its comments newest first, each with its author and date; a GitHub issue is read with `gh issue view --json`, a
Linear issue with `linear-cli issues get` and `linear-cli comments list`, both with `--output json`.

#### Scenario: A Linear issue

- **GIVEN** Linear issue RAP-123 "Fix login" is In Progress with two comments
- **WHEN** the Issue tab shows it
- **THEN** it shows "RAP-123 Fix login", "In Progress", its link, its description, and the newer comment first

### Requirement: Loading and refreshing

The Issue tab SHALL fetch its issue when first drawn, show "Loading…" until it arrives without holding up the pane,
keep it for the session, and fetch again when Raph presses `r`, names another issue, or the current branch changes.

#### Scenario: Naming another issue

- **GIVEN** the Issue tab shows #42
- **WHEN** Raph runs `/kaizen show issue RAP-9`
- **THEN** the tab shows Linear issue RAP-9

### Requirement: Nothing to show

The Issue tab SHALL say in one line why it shows no issue: no issue was named and none was found from the PR or the
branch, the CLI it needs (`gh` or `linear-cli`) is not installed or not signed in, or the named issue does not exist.

#### Scenario: Nothing found

- **GIVEN** no issue was named, the branch `wip` has no PR, and `linear-cli context` finds nothing
- **WHEN** Raph opens the Issue tab
- **THEN** the tab says no issue was found for branch `wip`, and that `/kaizen show issue <ref>` names one
