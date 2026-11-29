# review-workflow Specification

## Purpose

TBD - created by archiving change 0008-add-review-workflow. Update Purpose after archive.

## Requirements

### Requirement: Review Raph's own branch

The review workflow SHALL review the current branch against its base (the open PR's base, else the default branch,
fetched from origin), over the full diff including uncommitted changes, after listing every changed file.

#### Scenario: A branch with uncommitted changes

- **WHEN** Raph runs `/kaizen:review` on a branch with commits ahead of `origin/main` and an uncommitted edit
- **THEN** the review lists every changed file, the uncommitted one included, and nothing is stashed

#### Scenario: Nothing to review

- **WHEN** the current branch has no change against its base
- **THEN** the reply says there is nothing to review and stops

### Requirement: Use the repo's review rules

The review workflow SHALL read the project file and the repo's own review rules before reviewing, and SHALL give those
rules to every reviewer.

#### Scenario: A repo with a review checklist

- **WHEN** the repo has a review skill or checklist
- **THEN** each reviewer's brief includes it

### Requirement: Scale reviewers to the change

The review workflow SHALL run one read-only reviewer subagent for under 100 changed lines (outside tests, docs and
generated files) and three in parallel, one angle each (correctness; simplicity and design; tests and security),
from 100 lines, on Opus.

#### Scenario: A small change

- **WHEN** the diff changes 40 lines of code
- **THEN** one reviewer runs

#### Scenario: A large change

- **WHEN** the diff changes 400 lines of code
- **THEN** three reviewers run in parallel

### Requirement: Confirmed, actionable findings

Each finding SHALL be confirmed in the code and SHALL state its `file:line`, severity, what the code does, what goes
wrong, the fix, the cost of skipping it and the cheapest enforcement level that would have caught it. Findings SHALL be
deduplicated and numbered, most severe first, with stable numbers.

#### Scenario: A planted bug

- **WHEN** the branch adds a function with an off-by-one error
- **THEN** the list holds a numbered finding on that function's line with its fix and enforcement level

### Requirement: Raph picks before any fix

The review workflow SHALL show the findings at once (Raph is the author) and SHALL edit no file until Raph picks which
findings to fix.

#### Scenario: Waiting for the pick

- **WHEN** the findings are listed
- **THEN** the reply asks which to fix and no file is edited in that turn

### Requirement: Fix what Raph picked

The review workflow SHALL fix only the picked findings, with the simplest change that fixes the cause, in commits by
concern, and SHALL run the checks of the package that changed. A high finding left unfixed SHALL be named again at the
end.

#### Scenario: Two of three findings picked

- **WHEN** Raph answers "fix 1-2" to three findings, #3 being high
- **THEN** #1 and #2 are fixed and committed, the checks run, and the final reply names #3 as unfixed
