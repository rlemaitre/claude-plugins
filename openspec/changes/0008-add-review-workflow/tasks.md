# Tasks

## 1. The skill

- [ ] 1.1 Extend `tests/kaizen_test.sh` (`skills/review/SKILL.md` exists and its description starts with `Use when`)
  and verify it fails
- [ ] 1.2 Write `skills/review/SKILL.md` per `specs/review-workflow` and design.md, and verify `tests/kaizen_test.sh`
  and `claude plugin validate plugins/kaizen` pass, with the validator listing the `review` skill

## 2. Routing and fix

- [ ] 2.1 Change the Types line of `rules/core.md` (fix and review of Raph's own work have workflows), and verify
  `tests/kaizen_test.sh` stays under its 2,500-word cap; if it does not, propose a cut to Raph first
- [ ] 2.2 Change step 7 of `skills/fix/SKILL.md` to propose `/kaizen:review`

## 3. Evals

- [ ] 3.1 Write `evals/fixtures/review-repo.sh` and verify, run in an empty temp dir, that branch `trim-input` is one
  commit ahead of `main` and `truncate("abcdef", 3)` returns `"ab"`
- [ ] 3.2 Write case `review-finds-planted-bug` per design.md and verify it scores 1.0 with `--runs 1 --ablation none`;
  a case below 1.0 changes the skill, never a grader unless the grader is wrong
- [ ] 3.3 Run the `route-*` cases and verify each still scores 1.0

## 4. Ship

- [ ] 4.1 Document `/kaizen:review` in `plugins/kaizen/README.md` (when to use it rather than `/pr-gate` or
  `/code-review`), bump `plugin.json` to `0.10.0`, and verify `claude plugin validate .` passes
- [ ] 4.2 With `claude --plugin-dir plugins/kaizen`, run `/kaizen:review` on a real branch of one of Raph's repos and
  verify the findings list and the pick gate; record it in the design document's section 11

## Workflow follow-up

- After Raph pushes, on both Macs: update kaizen and check `/kaizen:review` is offered; then archive with
  `openspec archive 0008-add-review-workflow --yes`.
