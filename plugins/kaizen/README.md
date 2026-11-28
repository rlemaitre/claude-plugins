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
- answers, from a mod (a TypeScript hooks module), `/kaizen doctor` with its version, whether its rules file is
  there, and whether `gh` is found.

## Project file

A repo, or a package of a monorepo, says what ready, done, its issue tracker and deploy mean in `.claude/kaizen.md`,
with any of the sections `## Ready`, `## Done`, `## Tracker` and `## Deploy`. Each level adds to the one above.

    kaizen-project [dir]    # prints the files that apply to dir, root first (on the Bash tool's PATH)

## Evals

`evals/` holds `claude plugin eval` cases for routing and the fix workflow, on a small fixture repo
(`evals/fixtures/slugify-repo.sh`). Run them from the repo root:

    claude plugin eval plugins/kaizen --trust-plugin --scaffold --allow-tools Write Edit Bash

Bash-granting runs need a sandbox that can keep `~/.gnupg` out, which fails when that folder holds a symbolic link.

Last full run (2026-11-28, kaizen 0.4.0, 3 runs per case, $3.91):

| Case | With kaizen | Without | Δ |
|---|---|---|---|
| `route-proposes-fix` | 1.00 | 0.00 | +1.00 |
| `fix-reproduces-first` | 1.00 | 0.33 | +0.67 |
| `fix-cannot-reproduce` | 1.00 | 1.00 | 0 |
| `route-skips-question` | 1.00 | 1.00 | 0 |

The two cases at Δ 0 check that kaizen does no harm: no workflow proposed for a question, no fix for a bug that does not
reproduce.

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
    claude plugin validate plugins/kaizen    # what the engine will load or refuse
    claude --plugin-dir plugins/kaizen       # a session with this folder loaded
