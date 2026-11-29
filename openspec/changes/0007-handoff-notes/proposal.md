# Proposal

## Why

The Sessions rule (change `0006-session-hygiene`) asks for a handoff note at the end of a phase and a new session
started from it, but a new session does not know a note exists. On 2026-11-29, after changes 0005 and 0006, the only
record of the work left was "Work Mac: not verified yet" in the harness design document; a new session would have
missed the rest.

## What Changes

- A `SessionStart` hook on `startup` and `clear` prints one line per handoff note it finds, and nothing when there is
  none:
  - each open OpenSpec change (not archived), with its done and total tasks, found through `kaizen-openspec --root`
    (the repo's `openspec/` or the project's `02_notes/openspec/` store), e.g.
    `kaizen: open change 0007-handoff-notes (3/7 tasks done)`;
  - a note for work outside a change, at `${CLAUDE_PLUGIN_DATA}/handoff/<key>.md` (per Mac, out of the repo, so
    work repos get no new file), e.g. `kaizen: handoff note <path>`. The key is the main repo's path, `/` turned into
    `-`, from the project down in the workspace's `03_projects/` (`claude-plugins-repo`), from `workspace/` down
    elsewhere in the workspace, else from the home directory down.
- One line in `## Sessions`: a handoff note says what is left to do; when kaizen points to one at session start,
  propose starting from it, and update or delete it once done.
- About 20–40 tokens at session start when a note exists; the model reads the note only if Raph agrees.

Fix found on 2026-11-29, before the push: a `SessionStart` or `UserPromptSubmit` hook's plain stdout goes to the model
only, so Raph never saw these lines, nor `session-check.sh`'s cache and context warnings. Both hooks now print one
JSON object with the same text in `systemMessage` (shown to Raph) and `hookSpecificOutput.additionalContext` (the
model's context), one line per note joined by newlines. A toast from `register.ts` was weighed and set aside: it fades
after 4 s, does not reach the model, and its `session.start` does not fire on `/clear`.

Known limit: a note in `CLAUDE_PLUGIN_DATA` stays on its Mac. Open changes reach both Macs through git once pushed.

## Capabilities

### Modified Capabilities

- `session-hygiene`: point to handoff notes at session start.

## Impact

- `plugins/kaizen/hooks/hooks.json`, a new hook script, `plugins/kaizen/hooks/session-check.sh`, `plugins/kaizen/rules/core.md`, `tests/kaizen_test.sh`, `tests/kaizen-handoff_test.sh`;
  version `0.9.0`.
