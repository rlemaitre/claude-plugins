# Design

## Context

See proposal.md. kaizen's mod already registers `/kaizen` (doctor) and the git guards. The mod API draws `Markdown`
(`text`), `Code` (`source`, `format: 'diff'`, `path`), `Image` (`source: { png }`, `columns`, `rows`, `alt`), `Box`,
`Text` and `Button`, in a pane opened with `$.ui.open({ id, title, focus, closeOnEscape })` and drawn by a
`ui.render` hook on `{ component: 'Pane' }`. `Svg` does not draw in the terminal, and `Markdown` does not draw Mermaid.

## Goals / Non-Goals

**Goals:** the pane, Docs and Changes, opened by command and tool; testable with `claude-code/testing` (`$.ui.mount`).

**Non-Goals:** PR and Issue tabs (0004); editing from the pane; uninstalling md-show and kitty-image (retirement
plan); following a document's links to other documents.

## Decisions

- **Own tab row, not one pane per tab.** One pane with a row of tab buttons, as the docs' tabs example draws it. One
  pane per tab would use Claude Code's own tab bar, but that bar mixes in other mods' panes (terminal-browser).
- **State in module variables, plus `$.state`.** The open tab, the shown path and the changed files live in the module;
  the shown path and the open tab are also kept in `$.state` so a reload keeps them. No `$.store`: nothing needs to
  survive the session.
- **The `show` tool** (`$.tool.register`, listed as `mcp__kaizen__show`, `isDeferred: false` so Claude reaches for it)
  takes `{ path }`; `/kaizen show [file]` does the same. Both reuse one `showPath($, path)`.
- **Pictures are PNG.** A PNG is read as bytes (`$.fs.read(path, { as: 'bytes' })`). An SVG goes through `rsvg-convert`
  and a Mermaid block through `mmdc`, each to a PNG in `~/.cache/kaizen/`, named by a hash of its
  content, through `$.process.run`. A failed conversion falls back to the
  alt text or the diagram's source, never to an error in the tab.
- **The document is cut at its pictures:** the text between pictures is one `Markdown` element, each picture one
  `Image`, in a column. Picture size: the pane's width in columns, and rows from the PNG's aspect ratio.
- **Changed files** come from `tool.call` results for Edit, Write, MultiEdit and NotebookEdit (their `file_path`), and
  after each Bash call from `git status --porcelain` compared with its state at session start. Diffs come from
  `git diff HEAD -- <path>`, or the file as all-added lines when it is untracked.
- **Files the tab cannot draw** get a `Button` "Open with the default app" whose press runs `$.process.run(['open',
  path])`: Raph's press is the consent. The `show` tool's result names the offer so Claude can mention it.
- **Session commits:** at `session.start` the mod records the start time; the Commits list is
  `git log --all --since=<start> --format=%h%x09%s` in the session's repo, refreshed when the tab is drawn. Choosing a
  commit draws `git show --format= <hash>` as one diff per file. A session that runs in several repos lists the repo
  it started in.
- **Rules:** `core.md`'s "Documents and images" section says to show documents and images with kaizen's `show` tool
  instead of md-show and kitty-image.

## Risks / Trade-offs

- [A long document taller than the pane] → check how the pane scrolls a tall tree (the `scroll` prop the pane receives)
  in the first task, and cut the document only if the engine does not scroll it.
- [`git status` after every Bash call is slow in a large repo] → only in a git repo, with a timeout, and the
  spec's large-repo rule: no full-tree scan; limit to `--untracked-files=no` plus the session's own new files.
- [The VS Code extension draws `Code` as plain text] → accepted; the terminal is Raph's main surface.
