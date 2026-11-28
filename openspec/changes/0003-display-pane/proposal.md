# Proposal

## Why

kaizen shows documents through md-show, which renders HTML and opens it in a browser: it needs pandoc, a browser,
sign-ins, and once opened a tab Raph could not see. Images go through a separate plugin, kitty-image. Claude Code mods
draw Markdown, code, diffs and images natively in a pane, so kaizen can show what Raph reads in one place inside the
session: a pane with tabs. This change builds the pane with its first two tabs; the PR and Issue tabs follow in 0004.

## What Changes

- A kaizen pane with tabs: Docs and Changes now, PR and Issue in change 0004.
- Docs tab: a Markdown file drawn natively, with its PNG and SVG images and its Mermaid diagrams as pictures; a file
  it cannot draw can be opened with the default app, on Raph's press.
- Changes tab: the files this session changed and the commits it made, with their diffs.
- One way to open it, for Raph and for Claude: `/kaizen show [file]` and a `show` tool.
- kaizen's rules point to the pane instead of md-show and kitty-image; the design document's display section (6.3)
  says so. Uninstalling md-show and kitty-image stays in the roadmap's retirement plan.

## Capabilities

### New Capabilities

- `display-pane`: the kaizen pane, its tabs, and how Raph and Claude open it.
- `docs-tab`: showing a Markdown document with its images and diagrams.
- `changes-tab`: showing the files a session changed and their diffs.

### Modified Capabilities

None.

## Impact

- `plugins/kaizen/hooks/`: the pane and its tabs (mod code and tests); `rules/core.md` ("Documents and images");
  `docs/specs/2026-11-28-harness-design.md` (6.3); version `0.6.0`.
- Uses `rsvg-convert` for SVG and `mmdc` for Mermaid, both installed by the dotfiles.
