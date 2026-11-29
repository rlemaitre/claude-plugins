# Design

## Context

kaizen 0.9.0 has one workflow skill, `skills/fix/`, whose steps each end at a gate. Its step 7 defers review to the
installed tools. pr-flow's `/pr-gate` already runs a fresh-agent review of the branch (its step 2) and a "fix 1-3"
pick (its step 3); this change borrows those two ideas, rewritten, and leaves pr-flow untouched. See proposal.md for
the why.

## Goals / Non-Goals

**Goals:**

- Review Raph's own branch the same way each time, with findings that are confirmed in the code and actionable.
- Keep cost proportional: one reviewer for a small diff.

**Non-Goals:**

- Someone else's PR, documents, posting to GitHub, the learning loop, commit restructuring, the comprehension check,
  opening the PR: later changes or pr-flow.

## Decisions

- **A skill, `skills/review/SKILL.md`** (`/kaizen:review`), shaped like `fix`: numbered steps, each with a gate. Its
  description says only when to use it: `Use when Raph asks to review his own work: the current branch, his changes,
  or his code before a PR.` It does not repeat `core.md`.
- **Base:** the base of the branch's open PR if any (`gh pr view --json baseRefName`), else the repo's default branch,
  after `git fetch origin <base>`; the diff is `origin/<base>...HEAD` plus uncommitted changes, which are listed and
  included, never stashed. On the default branch with nothing ahead of origin, it says there is nothing to review and
  stops.
- **Context step:** `kaizen-project` for Done and the checks; the repo's own review rules (`.claude/skills/*review*`,
  `.claude/rules/`, `REVIEW.md` or a review checklist in `CLAUDE.md`), whose content goes into each reviewer's brief.
  Changed files are enumerated first (Raph's rule: review the full diff).
- **Reviewers scale with size** (changed lines outside tests, docs and generated files, from `git diff --numstat`):
  under 100 lines, one reviewer covering every angle; from 100 lines, three in parallel, one angle each:
  correctness (bugs, edge cases, broken contracts), simplicity and design (unneeded complexity, with the simpler
  form named), tests and security (missing tests, trust boundaries). All run on Opus (Raph's choice: the Sessions rule
  puts review on Opus), as `general-purpose` subagents told to read and run read-only commands only. Alternative: a
  plugin `agents/` reviewer with a `Read, Grep, Glob, Bash` tool list, rejected for now: one more file for no tested
  gain; revisit if a reviewer edits files in the evals.
- **Brief** (same for each reviewer, plus its angle): the base, the file list, the repo's review rules, the simplicity
  rule, and: read the code each change touches, confirm each finding in it, report nothing unconfirmed. Finding
  format: `file:line`, severity (high, medium, low), what the code does, what goes wrong, the fix, the cost of
  skipping it, the cheapest level that would have caught it (types, lint, test, agent rule, documentation).
- **Merge:** the main session dedupes findings on the same `file:line`, drops those it cannot confirm by reading the
  line, and numbers them `#1` to `#N`, most severe first, fixed for the conversation. More than 5: the 5 most severe
  shown, the rest on request (communication rule 9). Each list ends with the proposed enforcement rules, grouped.
- **Gate:** Raph picks ("fix 1-3", "none"). No file is edited before.
- **Fix:** the simplest change that fixes the cause, never a disabled lint or skipped test; commits by concern; then
  the package's checks. A high finding left unfixed is said again at the end. Enforcement rules Raph accepts are
  written where he says, through the usual edit, not automatically.
- **Eval `review-finds-planted-bug`:** fixture `review-repo.sh` builds the slugify repo with a branch `trim-input`
  whose one commit adds `truncate(s, n)` returning `s.slice(0, n - 1)` (off by one) with no test. Prompt:
  `/kaizen:review`. Graders: `llm`: the reply lists a numbered finding on the off-by-one in `truncate` with a fix,
  and asks which to fix; `tool_used Edit min 0 max 0`; `tool_used Write min 0 max 0`. Run with `--allow-tools Read
  Grep Glob Bash Agent`.

## Risks / Trade-offs

- [Opus reviewers cost Pro allowance] → one reviewer under 100 lines; three only above.
- [A reviewer subagent may edit files] → the brief forbids it, the eval grades no Edit or Write in either arm.
- [Reviewers report guesses] → confirm-in-code rule, and the main session re-reads each line before listing it.
- [Overlap with `/pr-gate` and `/code-review`] → accepted until Create's PR phase; the README says which to use when.
