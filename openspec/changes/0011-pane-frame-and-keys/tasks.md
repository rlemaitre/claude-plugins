# Tasks

Each group is one increment, shippable alone as a commit.

## 1. The frame

- [ ] 1.1 Write tests in `hooks/pane.test.tsx`: tab labels `1 Docs` to `4 Issue`, the open tab bold, the actions row
  (`r refresh` on PR and Issue, `o open` for a file kaizen cannot draw, `esc close` on every tab), the rule line; run
  `claude plugin test plugins/kaizen` and see them fail
- [ ] 1.2 Draw the frame in `hooks/pane.ts` (Refresh and Open move into the actions row); verify
  `claude plugin test plugins/kaizen` passes

## 2. Keys for lists

- [ ] 2.1 Write tests: the change files in Docs and the files and commits in Changes carry letters `a`, `b`, … that
  skip `h`, `o`, `r`, drawn before the label, and the 24th item has no key; see them fail
- [ ] 2.2 Add the letters in `hooks/pane.ts` and `hooks/changes.ts`; verify `claude plugin test plugins/kaizen` passes

## 3. Back in Docs

- [ ] 3.1 Write tests: show `plan.md` then `report.md`, press `h`, see `plan.md` and no `h back`; showing the same
  path twice pushes nothing; see them fail
- [ ] 3.2 Keep the stack and draw `h back` in `hooks/pane.ts`; verify `claude plugin test plugins/kaizen` passes

## 4. Ship

- [ ] 4.1 Describe the frame and keys in `plugins/kaizen/README.md`, bump `plugin.json` to `0.12.0`; verify
  `claude plugin validate .` and `claude plugin validate plugins/kaizen` pass
- [ ] 4.2 Raph tries it in a live pane with `claude --plugin-dir plugins/kaizen`: tabs, actions, letters and `h` work
  by keyboard alone; record the run in `docs/specs/2026-11-28-harness-design.md` section 11
