# Proposal

## Why

Testing `/kaizen:create` found two gaps. Claude named the workflow but never loaded its skill, so it ran without the
steps. And the Docs tab showed only `design.md` of an OpenSpec change, with no way to reach the proposal, the tasks or
the spec deltas. Both were fixed in code and rules first; this change records them in the specs.

## What Changes

- Routing: starting a workflow, after Raph's OK or when he names the type, means loading its skill first.
- Docs tab: a document inside an OpenSpec change offers the change's other Markdown files as buttons.

## Capabilities

### Modified Capabilities

- `routing`: starting a workflow loads its skill.
- `docs-tab`: navigate between the files of an OpenSpec change.

## Impact

- `plugins/kaizen/`: `rules/core.md`, `hooks/pane.ts` and its test, one eval case `create-loads-skill`; version
  `0.11.2`.
