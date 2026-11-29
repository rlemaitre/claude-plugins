# session-hygiene Specification

## Purpose

Keep sessions short and cheap: one per phase, a new one once the prompt cache has expired, the cheaper model for
routine work.

## Requirements

### Requirement: Warn when the cache has expired

When Raph sends a prompt more than an hour after the last assistant turn, kaizen SHALL show Raph and add to the
context one line saying how long it has been and that the prompt cache has expired, and the model SHALL propose a new
session from the handoff note before going on.

#### Scenario: A session resumed the next day

- **WHEN** the last assistant turn is 3 hours old and Raph sends a prompt
- **THEN** Raph sees and the context gets `kaizen: 3 h since the last turn, the prompt cache has expired.`
- **AND** the reply proposes a new session from the handoff note

#### Scenario: A quick follow-up

- **WHEN** the last assistant turn is 10 minutes old
- **THEN** kaizen adds nothing

### Requirement: Warn once when the context is large

When the context reaches 200k tokens, kaizen SHALL show Raph and add to the context one line saying its size, once
per session, and the model SHALL write a handoff note and propose a new session.

#### Scenario: Context passes 200k

- **WHEN** the last assistant turn's input, cache-read and cache-write tokens add up to 212,000
- **THEN** Raph sees and the context gets `kaizen: the context is at 212k tokens.`
- **AND** the next prompt in the same session gets no second warning

### Requirement: Model per kind of work

The rules SHALL send implementation and routine subagents to `sonnet`, keep design, hard debugging and review on
Opus, and propose a model switch only at a session start.

#### Scenario: Briefing an implementation subagent

- **WHEN** the model starts a subagent to implement a task
- **THEN** it sets `model: "sonnet"`

### Requirement: Point to handoff notes at session start

On `startup` and `clear`, kaizen SHALL show Raph and add to the context one line per open OpenSpec change (with its done and total tasks) and
one line for a handoff note in `${CLAUDE_PLUGIN_DATA}/handoff/<key>.md`, and nothing when there is neither. The key
SHALL be the main repo's path with `/` turned into `-`, from the project down in the workspace's `03_projects/`, from
`workspace/` down elsewhere in the workspace, else from the home directory down. The model
SHALL propose starting from them.

#### Scenario: An open change

- **WHEN** a session starts in a repo whose `openspec/changes/0007-handoff-notes/tasks.md` has 3 of 7 tasks checked
- **THEN** Raph sees and the context gets `kaizen: open change 0007-handoff-notes (3/7 tasks done)`
- **AND** the first reply proposes starting from that change

#### Scenario: Nothing to hand off

- **WHEN** a session starts with no open change and no handoff note
- **THEN** kaizen prints nothing

#### Scenario: A handoff note in a workspace project

- **WHEN** a session starts in `~/Developer/workspace/03_projects/claude-plugins/repo` and
  `${CLAUDE_PLUGIN_DATA}/handoff/claude-plugins-repo.md` exists
- **THEN** Raph sees and the context gets `kaizen: handoff note <that path>`
