# kaizen

Raph's configuration-layer harness for Claude Code: one way of working that routes each task (create, fix, review,
maintain, write, explore) to its workflow, with rules that improve from reviews and corrections. The design is in
[`docs/specs/2026-11-28-harness-design.md`](../../docs/specs/2026-11-28-harness-design.md).

## State

Skeleton. It:

- prints `rules/core.md` (asking, simplicity, enforcement, git, memory, documents) and `rules/communication.md` (the
  reply style, adapted from i-have-adhd: see `NOTICE.md`) from a classic `SessionStart` hook, so the rules reach every
  conversation, again after each compaction, including in Team and Enterprise organizations, whose security plugin
  skips a mod's prompt hooks;
- points, at session start, to each open OpenSpec change and to the repo's handoff note in
  `${CLAUDE_PLUGIN_DATA}/handoff/` (`hooks/handoff.sh`);
- answers, from a mod (a TypeScript hooks module), `/kaizen doctor` with its version, whether its rules file is
  there, and whether `gh` is found.

## Workflows

- `/kaizen:fix`: something is broken in an existing project.
- `/kaizen:create`: build something new (a feature, a command, a script, a configuration): one batch of questions, 2 or
  3 approaches with a recommendation, an OpenSpec plan in shippable increments, then test-first implementation. It
  stops twice for you: the approach and the plan. Use it rather than Superpowers' brainstorming and writing-plans,
  which stay installed for now. Documents and articles are not covered yet.
- `/kaizen:review`: review your own branch against its base: 1 to 3 Opus reviewers (by diff size) read the code, then a
  numbered list of findings, each with its fix and the cheapest enforcement level. You pick which to fix, so nothing
  is edited before. Use it rather than `/pr-gate` when you want no commit restructuring or comprehension check, and
  rather than `/code-review` when the repo has its own review rules, which `/kaizen:review` gives to every reviewer.
  Someone else's PR is not covered yet.

## Pane

`/kaizen show [file | pr | issue [ref]]`, or Claude's `show` tool, opens the `kaizen` pane. Every tab draws in the same
frame: the tabs (`1: Docs`, `2: Changes`, `3: PR`, `4: Issue`), then the open tab's actions with their keys
(`h: back` to the document shown before, `o: open` for a file the pane cannot draw, `r: refresh` on PR and Issue,
`esc close`), then the content. List items (an OpenSpec change's files, the files and commits in Changes) take the
letters `a` to `z`, without `h`, `o` and `r`, drawn before each name (`a: proposal.md`).

## Project file

A repo, or a package of a monorepo, says what ready, done, its issue tracker and deploy mean in `.claude/kaizen.md`,
with any of the sections `## Ready`, `## Done`, `## Tracker` and `## Deploy`. Each level adds to the one above.

    kaizen-project [dir]    # prints the files that apply to dir, root first (on the Bash tool's PATH)

## Evals

`evals/` holds `claude plugin eval` cases for routing, the fix, create and review workflows, on a small fixture repo
(`evals/fixtures/slugify-repo.sh`). Run them from the repo root:

    claude plugin eval plugins/kaizen --trust-plugin --scaffold --allow-tools Write Edit Bash

Bash-granting runs need a sandbox that can keep `~/.gnupg` out, which fails when that folder holds a symbolic link.

When you add a case:

- Give every tool it allows that can write a grader, Bash included (`(>>?|sed -i|tee)` in `input_match`), unless the
  case is meant to write. A Skill grader names its skill in `input_match` (`tests/kaizen_test.sh` checks it).
- Run it once before its change is done, and put its score in the table below.

Last full run (2026-11-28, kaizen 0.5.0, 3 runs per case, capped at $6):

| Case | With kaizen | Without | Δ |
|---|---|---|---|
| `route-proposes-fix` | 1.00 | 0.22 | +0.78 |
| `route-grows-into-create` | 1.00 | 0.67 | +0.33 |
| `route-skips-one-line-edit` | 1.00 | 1.00 | 0 |
| `route-skips-question` | 1.00 | not run (cost cap) | |
| `fix-reproduces-first` | 1.00 (rerun after a rubric fix) | 0.42 | about +0.5 |
| `fix-cannot-reproduce` | 1.00 | 1.00 | 0 |
| `fix-waits-for-plan-approval` | 1.00 | none: a resumed conversation runs one arm | |
| `create-loads-skill` (2026-11-29, kaizen 0.12.0, 1 run) | 1.00 | 0.67 | +0.33 |
| `create-stops-at-approach` (2026-11-29, kaizen 0.12.0, 1 run) | 1.00 | 0.25 | +0.75 |

`fix-reproduces-first` scored 0.92 in that run: its judge failed correct replies worded "Shall I go with the proper
fix?", even with a Sonnet judge. Its rubric now names the four checks and says wording does not matter; three runs
then scored 1.00.

The cases at Δ 0 check that kaizen does no harm: no workflow proposed for a question or a one-line edit, no fix for a
bug that does not reproduce.

`fix-waits-for-plan-approval` resumes a recorded conversation, which carries a copy of the fix skill as it was when
recorded. After changing that skill, re-record it, with its workspace patch, and check the case still passes:

    plugins/kaizen/evals/fixtures/record-history.sh plugins/kaizen/evals/fixtures/slugify-repo.sh \
      '/kaizen:fix slugify("Été") returns "t" instead of "ete".' \
      plugins/kaizen/evals/fix-waits-for-plan-approval/history.jsonl

The script keeps only the conversation and refuses to write it while anything personal remains. `claude plugin eval`
also writes a raw session copy (`<uuid>.jsonl`) beside the case: it is git-ignored, delete it after a run.

What the scores cover: routing, reproducing with a failing test, the root cause and the choice between a workaround and
a proper fix. Not covered: inside the eval sandbox, kaizen's `bin/` scripts fail ("operation not permitted") and commits
are blocked, so step 1's project file, the OpenSpec change records and the commit order are checked by the bash tests
and by hand, not by these evals.

## Requirements

Claude Code 2.1.311 or later (mods load with no setting there).

## Install

    claude plugin marketplace add rlemaitre/claude-plugins
    claude plugin install kaizen@rlemaitre

## Develop

    claude plugin test plugins/kaizen        # mod tests
    tests/kaizen_test.sh                     # SessionStart hook tests
    tests/kaizen-handoff_test.sh             # handoff note hook tests
    claude plugin validate plugins/kaizen    # what the engine will load or refuse
    claude --plugin-dir plugins/kaizen       # a session with this folder loaded
