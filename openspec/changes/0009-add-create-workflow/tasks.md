# Tasks

## 1. The skill

- [x] 1.1 Extend `tests/kaizen_test.sh` (`skills/create/SKILL.md` exists and its description starts with `Use when`)
  and verify it fails
- [x] 1.2 Write `skills/create/SKILL.md` per `specs/create-workflow` and design.md, and verify `tests/kaizen_test.sh`
  and `claude plugin validate plugins/kaizen` pass, with the validator listing the `create` skill

## 2. Routing

- [ ] 2.1 Change the Types line of `rules/core.md` (create has a workflow), and verify `tests/kaizen_test.sh` stays
  under its word cap; if it does not, propose a cut to Raph first

## 3. Evals

- [ ] 3.1 Write case `route-proposes-create` and verify it scores 1.0 with `--runs 1 --ablation none`
- [ ] 3.2 Write case `create-stops-at-approach` and verify it scores 1.0 with `--runs 1 --ablation none`; a case below
  1.0 changes the skill, never a grader unless the grader is wrong
- [ ] 3.3 Run the other `route-*` cases (`route-grows-into-create` included) and verify each still scores 1.0

## 4. Ship

- [ ] 4.1 Document `/kaizen:create` in `plugins/kaizen/README.md` (when to use it rather than Superpowers'
  brainstorming), bump `plugin.json` to `0.11.0`, and verify `claude plugin validate .` passes
- [ ] 4.2 With `claude --plugin-dir plugins/kaizen`, run `/kaizen:create` on a real small feature of one of Raph's
  repos and verify the batch of questions, the approach gate and the plan gate; record it in the design document's
  section 11

## Workflow follow-up

- After Raph pushes, on both Macs: update kaizen and check `/kaizen:create` is offered; then archive with
  `openspec archive 0009-add-create-workflow --yes`.
