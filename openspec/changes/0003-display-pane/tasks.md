# Tasks

## 1. The pane and its tabs

- [x] 1.1 Write mod tests (`claude-code/testing`, `$.ui.mount`): `/kaizen show` opens a pane titled `kaizen` on Docs;
  pressing `2` shows Changes and marks it open; reopening keeps the tab; and verify they fail
- [x] 1.2 Implement the pane, the tab row, `/kaizen show [file]` and the `show` tool, check how a tall tree scrolls,
  and verify the tests, the type-check and `claude plugin validate` pass

## 2. Docs tab

- [x] 2.1 Write tests: a Markdown file draws as `Markdown` with its path; a PNG link draws as `Image`; a Mermaid block
  and an SVG convert to PNG (stubbed `process.run`), and fall back to source or alt text when conversion fails; a
  missing file gives a one-line reason and a tool result saying not found; a PDF shows the "Open with the default
  app" button, runs `open` only when pressed, and the tool result mentions it; and verify they fail
- [x] 2.2 Implement the Docs tab and verify the tests pass

## 3. Changes tab

- [x] 3.1 Write tests: an Edit and a Write add their files, newest first; a Bash call that changes a tracked file adds
  it; choosing a file draws its `git diff HEAD` as a diff; an untracked file draws as all-added; outside git the list
  stays and says diffs and commits need git; commits made since the session started, on any branch, are listed newest
  first and choosing one draws its diff per file; and verify they fail
- [x] 3.2 Implement the Changes tab and verify the tests pass

## 4. Rules, design and version

- [x] 4.1 Update `rules/core.md` "Documents and images" to use kaizen's `show` tool, update the design document's 6.3,
  bump `plugin.json` to `0.6.0`, and verify `tests/kaizen_test.sh` (word cap included) and `openspec validate --strict`
  pass

## 5. This Mac

- [ ] 5.1 In a session started with `claude --plugin-dir plugins/kaizen`, verify: Claude shows a plan with a Mermaid
  diagram and an image in the Docs tab; after a few edits and a commit, the Changes tab lists the files and the commit
  and shows their diffs; a PDF offers to open in the default app; record it in the design document's section 11

## Workflow follow-up

- Archive the change with `openspec archive 0003-display-pane` once 5.1 is done.
