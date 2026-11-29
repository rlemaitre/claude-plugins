# Proposal

## Why

kaizen's `SessionStart` hook prints `rules/core.md` and `rules/communication.md` in one command: 14,005 characters.
Claude Code caps each hook's plain stdout at 10,000 characters; above that it saves the output to a file and puts only
a 2,000-character preview into the context ("Output too large (13.2KB)", seen on 2026-11-29 in session
`77ff204c-7437-48a1-aa14-a7394c01c2c2` on athena, and in every session on the work Mac since 2026-11-28). The model
sees "Asking" and the start of "Simplicity", nothing else: no gates, no simplicity checklist, no Git rules, no
communication style.

Source: the hooks reference (code.claude.com/docs/en/hooks.md): "A hook's `additionalContext`, `systemMessage`, and
`initialUserMessage` strings, and its plain stdout, are capped at 10,000 characters", "Claude Code measures each string
on its own, even when several hooks run for the same event."

## Root cause

One hook concatenates two files whose total passes the per-hook cap.

## What Changes

- Two `SessionStart` hooks, one per rule file, so each stays under the cap.
- A test that each hook prints fewer than 10,000 characters.
- A trim of both rule files: text that repeats another rule or explains a rule without changing behavior goes. The
  meaning stays; Raph reviews the rule-text diff before it is committed.

Rejected: shortening both files to fit one hook (about 30% cut, meaning drifts, headroom stays thin); moving sections
into skills (the model may not load them when needed, for about 1,700 tokens saved).

## Capabilities

### New Capabilities

- `session-rules`: how kaizen's rules reach the model at session start.

## Impact

- `plugins/kaizen/hooks/hooks.json`, `plugins/kaizen/rules/*.md`, `tests/kaizen_test.sh`; version `0.7.1`.
- Always-loaded text: about 3,500 tokens per request, against about 500 today (the preview), all of it rules.
