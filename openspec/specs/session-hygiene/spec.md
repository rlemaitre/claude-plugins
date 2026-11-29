# session-hygiene Specification

## Purpose

Keep sessions short and cheap: one per phase, a new one once the prompt cache has expired, the cheaper model for
routine work.

## Requirements

### Requirement: Warn when the cache has expired

When Raph sends a prompt more than an hour after the last assistant turn, kaizen SHALL add one line to the context
saying how long it has been and that the prompt cache has expired, and the model SHALL propose a new session from the
handoff note before going on.

#### Scenario: A session resumed the next day

- **WHEN** the last assistant turn is 3 hours old and Raph sends a prompt
- **THEN** the context gets `kaizen: 3 h since the last turn, the prompt cache has expired.`
- **AND** the reply proposes a new session from the handoff note

#### Scenario: A quick follow-up

- **WHEN** the last assistant turn is 10 minutes old
- **THEN** kaizen adds nothing

### Requirement: Warn once when the context is large

When the context reaches 200k tokens, kaizen SHALL add one line to the context saying its size, once per session,
and the model SHALL write a handoff note and propose a new session.

#### Scenario: Context passes 200k

- **WHEN** the last assistant turn's input, cache-read and cache-write tokens add up to 212,000
- **THEN** the context gets `kaizen: the context is at 212k tokens.`
- **AND** the next prompt in the same session gets no second warning

### Requirement: Model per kind of work

The rules SHALL send implementation and routine subagents to `sonnet`, keep design, hard debugging and review on
Opus, and propose a model switch only at a session start.

#### Scenario: Briefing an implementation subagent

- **WHEN** the model starts a subagent to implement a task
- **THEN** it sets `model: "sonnet"`
