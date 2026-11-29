# Proposal

## Why

Token audits on both Macs (2026-11-29) show the cost comes from session shape, not from chores. On athena in
November ($224), two sessions made 70% of the month; one ran 1,023 requests at 402k average context. On the work Mac
($776), cache writes are 45% of the cost: one session carries a ticket from brief to PR with breaks of 15 to 90 hours
at 260–420k average context, and resuming after more than an hour rewrites the whole context (59 resumes, $79).
Subagents are 25% of the month. Measured levers there: Sonnet for routine work and subagents ($80–170 a month), a new
session per phase with context near 200k ($60–90), no resume after more than an hour (about $55).

The model cannot see either signal: Claude Code gives hooks no context size and no idle time, only `transcript_path`.
The transcript holds both: each assistant entry has a `timestamp` and a `usage` whose input, cache-read and
cache-write tokens add up to the context size.

## What Changes

- A `## Sessions` section in `rules/core.md`: one session per phase with a handoff note, a new session once the cache
  has expired, Sonnet for implementation and routine subagents, model switches only at a session start.
- A classic `UserPromptSubmit` hook (`hooks/session-check.sh`, bash and jq) that reads the transcript and adds one line
  to the context only when a threshold is passed: more than an hour since the last assistant turn (each time), or a
  context of 200k tokens or more (once per session, remembered in `CLAUDE_PLUGIN_DATA`).
- Known gap: a forked session (`--fork-session`) gets no notice, since its transcript file does not exist yet when
  the hook runs.
- Tests on transcript fixtures, which also pin the transcript fields the hook reads (the format is not a documented
  contract).

## Capabilities

### New Capabilities

- `session-hygiene`: how kaizen keeps sessions short and cheap.

## Impact

- `plugins/kaizen/rules/core.md`, `plugins/kaizen/hooks/hooks.json`, `plugins/kaizen/hooks/session-check.sh`,
  `tests/kaizen_test.sh`; version `0.8.0`.
- Always-loaded text: about 120 tokens more per request. The hook adds about 20 tokens, only when a threshold passes.
