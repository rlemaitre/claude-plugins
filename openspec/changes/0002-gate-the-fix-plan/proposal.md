# Proposal

## Why

The first real use of `/kaizen:fix` (2026-11-28, on Raph's website: a resume link to a project page that did not
exist) went from Raph's answers straight into editing tests, in auto mode. It never showed a plan, never waited for his
approval, never wrote the OpenSpec change it said it would, and never said that "create a site page" had turned the fix
into new work. Raph expects to see and approve the plan before any code changes.

## What Changes

- The fix workflow records its plan as an OpenSpec change, shows it, and waits for Raph's approval before changing
  code. A one-line fix needs no plan and no approval.
- After Raph's choice, the fix workflow re-checks the task's type: when the chosen option is new work (a page, a
  feature), it proposes switching to create before anything else.
- When a request that looked like a one-line edit turns out bigger, the reply names the new type.
- A workflow's gates hold in auto mode: auto mode skips permission prompts, never Raph's decisions.
- Evals for each, including one that resumes a conversation right after the choice.

## Capabilities

### New Capabilities

- `workflow-gates`: how kaizen's workflow gates behave whatever the session's permission mode.

### Modified Capabilities

- `fix-workflow`: a plan-approval gate before implementing; re-checking the type after the choice.
- `routing`: naming the new type when a small request grows.

## Impact

- `plugins/kaizen/skills/fix/SKILL.md`, `plugins/kaizen/rules/core.md`, `plugins/kaizen/evals/`; version `0.5.0`.
