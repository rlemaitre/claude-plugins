## ADDED Requirements

### Requirement: Point to handoff notes at session start

On `startup` and `clear`, kaizen SHALL print one line per open OpenSpec change (with its done and total tasks) and
one line for a handoff note in `${CLAUDE_PLUGIN_DATA}/handoff/<repo>.md`, and nothing when there is neither. The model
SHALL propose starting from them.

#### Scenario: An open change

- **WHEN** a session starts in a repo whose `openspec/changes/0007-handoff-notes/tasks.md` has 3 of 7 tasks checked
- **THEN** the context gets `kaizen: open change 0007-handoff-notes (3/7 tasks done)`
- **AND** the first reply proposes starting from that change

#### Scenario: Nothing to hand off

- **WHEN** a session starts with no open change and no handoff note
- **THEN** kaizen prints nothing
