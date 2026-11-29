# display-pane Specification

## Purpose

Give Raph one place inside the session to read what kaizen shows him, organized in tabs, opened by him or by Claude.

## Requirements

### Requirement: One pane with tabs

kaizen SHALL draw a single pane titled `kaizen` whose first row lists its tabs (Docs, Changes, PR, Issue), shows which
one is open, and switches tabs with a press or the tab's number key (`1` to `4`).

#### Scenario: Switching tabs

- **GIVEN** the pane is open on Docs
- **WHEN** Raph presses `2`
- **THEN** the pane shows the Changes tab, and the tab row marks Changes as open

#### Scenario: Switching to the PR tab

- **GIVEN** the pane is open on Docs
- **WHEN** Raph presses `3`
- **THEN** the pane shows the PR tab, and the tab row marks PR as open

### Requirement: Opening the pane

The pane SHALL open from `/kaizen show [file]`, `/kaizen show pr`, `/kaizen show issue [ref]`, and from a `show` tool
Claude can call with a file path; a Markdown or image path opens the Docs tab on that file, `pr` opens the PR tab,
`issue` opens the Issue tab (on the issue `ref` names, when given), and no argument opens the pane on the tab last
open.

#### Scenario: Claude shows a plan

- **WHEN** Claude calls the `show` tool with the path of a Markdown file
- **THEN** the pane opens on the Docs tab with that file

#### Scenario: Raph opens the pane

- **WHEN** Raph runs `/kaizen show` with no argument
- **THEN** the pane opens on the tab that was open last, or Docs the first time

#### Scenario: Raph opens a named issue

- **WHEN** Raph runs `/kaizen show issue RAP-123`
- **THEN** the pane opens on the Issue tab with Linear issue RAP-123

### Requirement: Closing

Esc SHALL close the pane, and opening it again SHALL keep its tabs' content.

#### Scenario: Close and reopen

- **WHEN** Raph closes the pane with Esc and runs `/kaizen show` again
- **THEN** the pane shows the same tab and document as before
