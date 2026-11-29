# Proposal

## Why

kaizen's fix workflow ends with "until kaizen has its own review workflow, use the review tools already installed",
and routing answers a review request with "kaizen has no workflow for it yet". Review is the next roadmap item
(`docs/specs/2026-11-28-harness-design.md`, 5.3 and section 11). Today a review of Raph's own branch goes through
pr-flow's `/pr-gate` (only before a PR, with commit restructuring and a comprehension check) or Claude Code's
`/code-review`, neither of which reads the repo's own review rules first or ties a finding to the enforcement ladder.

## What Changes

- The Review workflow (`/kaizen:review`), for Raph's own work only: the current branch against its base, before a PR
  or at any point. Because Raph is the author, findings come at once (5.3, self-review exception).
  1. Context: base, full diff, project file, the repo's own review rules (4.9: the repo's checklist wins).
  2. Agent review: 1 to 3 read-only reviewer subagents on Opus, scaled to the diff size, each reading the code the
     change touches, not only the diff.
  3. Findings: one numbered list, most severe first, each with what the code does, what goes wrong, the fix, the cost
     of skipping it, and the cheapest enforcement level that would have caught it (4.5).
  4. Gate: Raph picks the findings to fix ("fix 1-3").
  5. Fix the picked findings in commits and rerun the package's checks.
- Routing: review gets its workflow; the fix workflow's last step points to `/kaizen:review`.
- Evals: one case that the workflow reports a planted bug and edits nothing before Raph picks.

Not in this change (each a later task): reviewing someone else's PR (context brief, findings hidden until Raph asks),
reviewing documents, posting comments on GitHub, the learning loop, and changes to pr-flow (`/pr-gate` stays as it is).

## Capabilities

### New Capabilities

- `review-workflow`: the steps and gates of reviewing Raph's own branch.

### Modified Capabilities

- `routing`: review is a type with a workflow.
- `fix-workflow`: Done hands over to the review workflow.

## Impact

- `plugins/kaizen/`: a skill `skills/review/`, `rules/core.md` (the Types line), `skills/fix/SKILL.md` (step 7),
  an eval case and fixture, `README.md`; version `0.10.0`.
- `tests/kaizen_test.sh`: the review skill's description.
- Cost: each review spends 1 to 3 Opus subagent runs on the Pro allowance.
