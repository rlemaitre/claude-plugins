# session-rules Specification

## Purpose

Get the rules kaizen loads at session start to the model whole, in every session.

## Requirements

### Requirement: Rules load in full

Every rule file kaizen loads at session start SHALL reach the model whole, on `startup`, `resume`, `clear` and
`compact`. Each `SessionStart` hook SHALL print fewer than 10,000 characters, Claude Code's per-hook cap.

#### Scenario: A new session

- **WHEN** a session starts with kaizen installed
- **THEN** the context holds `rules/core.md` and `rules/communication.md` in full
- **AND** no "Output too large" notice replaces them

#### Scenario: A rule file grows past the cap

- **WHEN** a rule file passes 10,000 characters
- **THEN** `tests/kaizen_test.sh` fails
