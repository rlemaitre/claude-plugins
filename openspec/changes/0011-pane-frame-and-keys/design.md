# Design

## Context

Approach A of three, chosen by Raph on 2026-11-29 (step 2 of `/kaizen:create`). B (a sidebar beside the body) and C
(a `Select` per tab) were set aside: B squeezes the body in a narrow pane and needs picture widths recomputed, C hides
the choices and `Select` was never tried in a pane. A sidebar can come later, once A has been used live.

Raph's answers: the pain points are navigating documents, layout and looks, and keyboard use, not the content of the
other tabs. The scope is the whole pane in one design language, split into increments. Done means
`claude plugin test plugins/kaizen` and `claude plugin validate` pass, the spec deltas are written, and Raph tries it
in a live pane (`claude --plugin-dir plugins/kaizen`).

## Goals / Non-Goals

**Goals:** one frame for every tab; a key for every action and list item, shown on screen; a way back in Docs.

**Non-Goals:** what the Changes, PR and Issue tabs fetch or show; a sidebar; a forward key; mouse-only changes.

## Decisions

- **Frame:** row 1 is the tabs, labelled `1 Docs`, `2 Changes`, `3 PR`, `4 Issue`; the open one is bold, the others
  dim. Row 2 is the open tab's actions as dim Buttons labelled with their key (`h back`, `o open`, `r refresh`), with
  `esc close` at its end; a tab with no action shows only `esc close`. Then a rule line (`─` across `bodyColumns`),
  then the body. The actions sit at the top, not in a footer: the pane body scrolls, so a footer under a long
  document would be out of sight.
- **Letter keys:** a Button hotkey is one digit or one lowercase letter, and `1` to `4` are the tabs. List items take
  `a` to `z` in order, skipping the action keys `h`, `o` and `r`: 23 letters. Items past the 23rd have no key and stay
  pressable. The key is drawn before the label (`a proposal.md`), because the engine does not draw hotkeys. The
  letters live in `pane.ts`, which passes its `lettered` function to `renderChanges` (no import cycle); Changes
  numbers its files and commits across both lists.
- **Back:** a session-long stack of shown paths in `pane.ts`. Showing another document (the `show` tool, `/kaizen
  show <file>`, a change-file press) pushes the one shown; `h` pops it. Showing the same path again pushes nothing.
  The `h back` action is drawn only when the stack is not empty.
- **No new module:** the frame and the letters live in `pane.ts`, which already draws the tab row.

## Risks / Trade-offs

- [A list in Changes grows past 23 items] → the rest have no key; accepted, a session rarely touches that many.
- [Letter keys move when the Changes list grows] → accepted; the letter is drawn next to each item.
- [How dim and bold Buttons look in Ghostty and kitty] → checked live by Raph in the last task.
