# Tasks

## 1. Gates in the rules and the skill

- [x] 1.1 Extend `tests/kaizen_test.sh` (`## Gates` is a heading of `core.md`; the fix skill has a step `**Plan.**`
  whose gate is Raph's approval; a Routing line names the grown-request case) and verify it fails
- [x] 1.2 Write `## Gates` and the Routing line in `rules/core.md`, keeping the 2,500-word cap, and verify
  `tests/kaizen_test.sh` passes
- [x] 1.3 Update `skills/fix/SKILL.md` per design.md (type re-check at step 4, step 5 "Plan" with its gate), bump
  `plugin.json` to `0.5.0`, and verify `tests/kaizen_test.sh` and `claude plugin validate plugins/kaizen` pass

## 2. Evals

- [ ] 2.1 Add the `route-skips-one-line-edit` and `route-grows-into-create` fixtures and cases, and verify each scores
  1.0 at `--runs 1 --ablation none`
- [ ] 2.2 Record the `/kaizen:fix` conversation up to Raph's choice on the slugify fixture, scrub its local paths,
  write `fix-waits-for-plan-approval` with it as `context.history_file`, and verify the case loads and scores 1.0 at
  `--runs 1 --ablation none`
- [ ] 2.3 Run the whole suite with the baseline, `--max-cost-usd 6`, verify every case scores 1.0 with kaizen, and
  update the scores table in `plugins/kaizen/README.md`

## 3. This Mac

- [ ] 3.1 On this Mac, in a session started with `claude --plugin-dir plugins/kaizen`: run `/kaizen:fix` on a bug
  bigger than one line, and verify the plan is shown and nothing is edited before approval, also in auto mode; record
  it in the design document's section 11

## Workflow follow-up

- Archive the change with `openspec archive 0002-gate-the-fix-plan` once 3.1 is done.
