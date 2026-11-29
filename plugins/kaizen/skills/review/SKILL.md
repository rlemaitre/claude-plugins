---
name: review
description: Use when Raph asks to review his own work: the current branch, his changes, or his code before a PR.
---

# Review

Review Raph's own branch the same careful way each time. Raph is the author, so findings come at once. Each step ends
at a gate: do not start the next step before its gate holds. Edit no file before step 4.

1. **Context.** Find the base: the base of the branch's open PR (`gh pr view --json baseRefName`), else the repo's
   default branch. Run `git fetch origin <base>`; with no remote, use the local base branch instead. The diff is
   `origin/<base>...HEAD` (`<base>...HEAD` with no remote) plus uncommitted changes: list them and include them, never
   stash. When the current branch is the default branch with nothing ahead of origin, say there is nothing to review
   and stop. Run `kaizen-project` and keep its Done and checks. Read the repo's own review rules
   (`.claude/skills/*review*`, `.claude/rules/`, `REVIEW.md`, a review checklist in `CLAUDE.md`): the repo's checklist
   wins. List every changed file first, then count the changed lines outside tests, docs and generated files with `git
   diff --numstat`.
   Gate: you listed every changed file and know the base, the rules and the line count.

2. **Agent review.** Under 100 changed lines, run one reviewer covering every angle. From 100 lines, run three in
   parallel, one angle each: correctness (bugs, edge cases, broken contracts); simplicity and design (unneeded
   complexity, with the simpler form named); tests and security (missing tests, trust boundaries). Use `general-purpose`
   subagents on `opus`. Every brief holds: the base, the file list, the repo's review rules (their content), the
   Simplicity rule from core.md, its angle, and: "Read the code each change touches, not only the diff. Read and run
   read-only commands only; edit no file. Confirm each finding in the code and report nothing unconfirmed. For each
   finding give: `file:line`, severity (high, medium, low), what the code does, what goes wrong, the fix, the cost of
   skipping it, and the cheapest level that would have caught it (types, lint, test, agent rule, documentation)."
   Gate: every reviewer reported.

3. **Findings.** Merge the reports: dedupe findings on the same `file:line`, re-read each line and drop what you cannot
   confirm. Number the rest `#1` to `#N`, most severe first; the numbers stay fixed for the conversation. Show at most
   the 5 most severe, the rest on request. Under the list, group the proposed enforcement rules by level.
   Gate: the list is shown.

4. **Pick.** Ask which findings to fix ("fix 1-3", "none") and stop. Edit no file in this turn.
   Gate: Raph picked.

5. **Fix.** Fix only the picked findings, each with the simplest change that fixes the cause: never disable a lint or
   skip a test. Commit by concern, then run the checks of the package that changed. Write the enforcement rules Raph
   accepted where he says, through the usual edit. End by naming again any high finding left unfixed.
   Gate: the checks pass.
