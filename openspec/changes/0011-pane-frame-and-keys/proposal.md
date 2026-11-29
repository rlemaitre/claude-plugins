# Proposal

## Why

The kaizen pane is hard to move around in. The Docs tab remembers one document and has no way back; only the tab
numbers, `r` and `o` have keys, and no key is shown; each tab lays itself out its own way, with dim labels and blank
lines for spacing. Raph named navigating documents, layout and looks, and keyboard use as the pain points.

## What Changes

- Every tab draws in the same frame: the tab row with each tab's number, a row of the open tab's actions with their
  keys (Back, Open, Refresh), a rule line, then the body.
- Every list in the pane (an OpenSpec change's files, the Changes tab's files and commits) gives its items letter keys,
  shown before each label.
- The Docs tab keeps the documents shown this session: `h` goes back to the previous one.

## Capabilities

### Modified Capabilities

- `display-pane`: the shared frame and the letter keys for lists.
- `docs-tab`: going back through the documents shown.

## Impact

- `plugins/kaizen/hooks/`: `pane.ts`, `changes.ts` and their tests; `README.md`; version `0.12.0`.
