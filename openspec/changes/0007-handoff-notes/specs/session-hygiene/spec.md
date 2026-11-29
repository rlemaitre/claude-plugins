## ADDED Requirements

### Requirement: Point to handoff notes at session start

On `startup` and `clear`, kaizen SHALL print one line per open OpenSpec change (with its done and total tasks) and
one line for a handoff note in `${CLAUDE_PLUGIN_DATA}/handoff/<key>.md`, and nothing when there is neither. The key
SHALL be the main repo's path with `/` turned into `-`, from the project down in the workspace's `03_projects/`, from
`workspace/` down elsewhere in the workspace, else from the home directory down. The model
SHALL propose starting from them.

#### Scenario: An open change

- **WHEN** a session starts in a repo whose `openspec/changes/0007-handoff-notes/tasks.md` has 3 of 7 tasks checked
- **THEN** the context gets `kaizen: open change 0007-handoff-notes (3/7 tasks done)`
- **AND** the first reply proposes starting from that change

#### Scenario: Nothing to hand off

- **WHEN** a session starts with no open change and no handoff note
- **THEN** kaizen prints nothing

#### Scenario: A handoff note in a workspace project

- **WHEN** a session starts in `~/Developer/workspace/03_projects/claude-plugins/repo` and
  `${CLAUDE_PLUGIN_DATA}/handoff/claude-plugins-repo.md` exists
- **THEN** the context gets `kaizen: handoff note <that path>`
