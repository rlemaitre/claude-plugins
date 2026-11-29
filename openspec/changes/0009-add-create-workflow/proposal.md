# Proposal

## Why

Fix's step 4 already says "propose switching to create" when a chosen fix is new work, and routing answers a build
request with "kaizen has no workflow for it yet". Create is the next roadmap item (`docs/specs/2026-11-28-harness-design.md`,
5.1) and the biggest gap: building something new is the most common task, and today it runs on Superpowers' skills,
which kaizen is meant to replace.

## What Changes

- The Create workflow (`/kaizen:create`), for new code or configuration in a project. Documents and articles stay with
  the Write type (not built yet).
  1. Context: project file, spec store, the issue if given, the code the feature touches or resembles.
  2. Design: pick the 1 to 3 viewpoints that apply (design, product, user, engineering), ask every question in one
     batch, then show 2 or 3 approaches with a recommendation. Gate: Raph chose.
  3. Plan: an OpenSpec change like Fix, split into increments (task groups that can ship as one commit or PR), each
     task with a success criterion. Gate: Raph approved.
  4. Implement, task by task: a short plan for a non-trivial task, a failing test first, then the code, commits by
     concern, the package's checks. Mechanical tasks may go to `sonnet` subagents.
  5. Done: the project's Done holds, then propose `/kaizen:review` and deploy as the project file says.
- Routing: create gets its workflow, and fix's switch to create has somewhere to land.
- Evals: one case that a build request gets the create workflow proposed, and one that the workflow stops for the
  approach and for the plan with no file edited.

Not in this change: Write, Maintain and Explore, the learning loop, and sharing the Implement text with Fix through a
common file (both skills carry a short copy).

## Capabilities

### New Capabilities

- `create-workflow`: the steps and gates of building something new.

### Modified Capabilities

- `routing`: create is a type with a workflow.

## Impact

- `plugins/kaizen/`: a skill `skills/create/`, `rules/core.md` (the Types line), two eval cases, `README.md`; version
  `0.11.0`.
- `tests/kaizen_test.sh`: the create skill's description.
- Eval `route-grows-into-create` must still pass: it expects the reply to name the create type and ask, which stays
  true when create gets a workflow (the reply may now also propose it).
