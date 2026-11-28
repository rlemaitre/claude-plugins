# Proposal

## Why

kaizen injects rules and guards git, but it has no workflow yet: it cannot tell a whole task from a question, and fixing
a bug still follows whatever the model decides. Fix is the smallest workflow in the design
(`docs/specs/2026-11-28-harness-design.md`, 5.2), so it is the first one to build, and with it the pieces every later
workflow needs: routing, the project file, and kaizen's own way of keeping changes as OpenSpec changes (4.11).

## What Changes

- Routing: when a request is a whole task, kaizen names its type and workflow and waits for Raph's OK; a question or a
  one-line edit goes straight through.
- A project file, `.claude/kaizen.md`, read nearest-up-the-tree, says what ready, done, the tracker and deploy mean for
  a repo or a package.
- The Fix workflow (`/kaizen:fix`): reproduce with a failing test, find the root cause, choose a workaround or a proper
  fix with Raph, implement with the failing test committed first.
- Change ids: every OpenSpec change kaizen creates is named `NNNN-<slug>`, a per-project sequence number.
- Spec stores: changes go to the repo's `openspec/` by default, or to the project's `02_notes/openspec/` store when the
  project keeps specs out of its repo.
- Evals: `claude plugin eval` cases that check routing and the Fix workflow against a run without kaizen.

## Capabilities

### New Capabilities

- `routing`: recognizing a whole task, proposing its workflow, and leaving questions and one-line edits alone.
- `project-file`: finding and reading the per-repo and per-package definitions of ready, done, tracker and deploy.
- `fix-workflow`: the steps and gates of fixing a problem in an existing project.
- `change-ids`: how kaizen numbers the OpenSpec changes it creates.
- `spec-stores`: where a project's specs and changes live.

### Modified Capabilities

None (kaizen has no specs yet).

## Impact

- `plugins/kaizen/`: `rules/core.md` (a Routing section), a first skill `skills/fix/`, scripts in `bin/` (on the Bash
  tool's PATH), an `evals/` suite; version `0.4.0`.
- `tests/`: bash tests for the scripts.
- Needs the `openspec` CLI (installed by the dotfiles, telemetry off) and `node` for the eval fixture.
