# Tasks

## 1. Project file

- [x] 1.1 Write `tests/kaizen-project_test.sh` (no file prints nothing; root only; nested root first; a sibling is not
  read; outside git only the current directory) and verify it fails because `kaizen-project` does not exist
- [x] 1.2 Write `plugins/kaizen/bin/kaizen-project` per design.md and verify `tests/kaizen-project_test.sh` passes
- [x] 1.3 Document `kaizen-project` and `.claude/kaizen.md` in `plugins/kaizen/README.md`, add the test to the root
  README's Tests list, and verify the documented command prints the repo's project files

## 2. Change ids and spec stores

- [x] 2.1 Write `tests/kaizen-openspec_test.sh` (repo with `openspec/` runs plain; no `openspec/` but a sibling store
  `02_notes/openspec/` (root `02_notes/openspec/openspec/`) adds `--store <project>`, also from a worktree; neither
  exits 3; `--root` prints the resolved root), with a fake `openspec` on PATH that echoes its arguments, and verify it
  fails
- [x] 2.2 Write `plugins/kaizen/bin/kaizen-openspec` and verify `tests/kaizen-openspec_test.sh` passes
- [x] 2.3 Write `tests/kaizen-change-id_test.sh` (first change is `0001-<slug>`; next after `0001` archived as
  `2026-11-28-0001-a` and `0002-b` active is `0003-<slug>`; a number is not reused after an archive; a slug that is not
  kebab-case is refused) and verify it fails
- [x] 2.4 Write `plugins/kaizen/bin/kaizen-change-id` and verify `tests/kaizen-change-id_test.sh` passes, and that it
  prints `0002-<slug>` in this repo once change 0001 exists

## 3. Routing and the Fix skill

- [x] 3.1 Extend `tests/kaizen_test.sh` (`## Routing` is a heading of `core.md`; `skills/fix/SKILL.md`'s description
  starts with `Use when`) and verify it fails
- [x] 3.2 Write the `## Routing` section of `rules/core.md` per `specs/routing`, and verify `tests/kaizen_test.sh` stays
  under its 2,500-word cap
- [x] 3.3 Write `skills/fix/SKILL.md` per `specs/fix-workflow` and design.md, bump `plugin.json` to `0.4.0`, and verify
  `tests/kaizen_test.sh` and `claude plugin validate plugins/kaizen` pass, with the validator listing the `fix` skill

## 4. Evals

- [x] 4.1 Write `plugins/kaizen/evals/fixtures/slugify-repo.sh` and verify, run in an empty temp dir, that
  `node -e 'console.log(require("./slugify")("Été"))'` prints `t` and `node --test` passes
- [x] 4.2 Write the four cases of design.md, add `plugins/*/evals/results/` to `.gitignore`, and verify each scores
  1.0 with `claude plugin eval plugins/kaizen --scaffold --trust-plugin --runs 1 --ablation none --allow-tools Write
  Edit Bash`; a case below 1.0 changes the skill or the routing text, never a grader unless the
  grader is wrong
- [x] 4.3 Run the same command without `--runs 1 --ablation none`, with `--max-cost-usd 5`, and verify every case
  scores 1.0 with kaizen; record each case's WITH, W/OUT and Δ in `plugins/kaizen/README.md`

## 5. Both Macs

- [ ] 5.1 After Raph merges and pushes, on each Mac: update kaizen from the marketplace, check that `/kaizen:fix` is
  offered, and that a real bug report in one of his repos gets the fix workflow proposed before any edit; record both
  in the design document's section 11

## Workflow follow-up

- Archive the change with `openspec archive 0001-add-fix-workflow` once 5.1 is done, so its deltas become kaizen's
  first living specs.
