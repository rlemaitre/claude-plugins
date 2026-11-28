# Design

## Context

kaizen 0.3.0 is a mod (doctor, git guards) plus rules printed by a classic `SessionStart` hook, the only route that
reaches the model in the Enterprise organization (`docs/specs/2026-11-28-harness-design.md`, section 3). It has no skill
yet. Scripts in a plugin's `bin/` are on the Bash tool's PATH (`md-show` relies on it). The `openspec` CLI 2.2.0 is
installed by the dotfiles. See proposal.md for the why.

## Goals / Non-Goals

**Goals:**

- Routing and the Fix workflow, testable by evals against a run without kaizen.
- Deterministic helpers for what a model should not count or guess: the project files, the next change id, which
  OpenSpec root to use.

**Non-Goals:**

- The other workflows (create, review, maintain, write, explore): later changes.
- Rendering PRs and issues, the tasks feature, the learning loop.
- Migrating the approved design document into living specs: it stays as the vision document.

## Decisions

- **Routing is a rule, not a skill.** A `## Routing` section in `rules/core.md`, after `## Asking`. It must be on in
  every session and is short; a skill would need its own trigger to fire before the model starts working. Alternative:
  a `prompt.submit` mod hook classifying each prompt, rejected because a model call per prompt costs Pro allowance and
  latency.
- **The Fix workflow is a skill, `skills/fix/SKILL.md`** (`/kaizen:fix`). Its description says only when to use it
  (`Use when something is broken or behaves wrongly in an existing project: a bug, a failing test, an error report, a
  Sentry issue.`), never its steps (the description trap). Its body is the steps and gates of `specs/fix-workflow`,
  and it does not repeat the rules in `core.md`.
- **Three bash scripts in `plugins/kaizen/bin/`**, each tested by a `tests/*_test.sh` like the repo's other scripts:
  - `kaizen-project [dir]`: prints the project files per `specs/project-file`, root first, each after a
    `# <path relative to the git root>` line; nothing and exit 0 when there is none.
  - `kaizen-change-id <slug>`: prints the next `NNNN-<slug>` per `specs/change-ids`, from the change folders of the
    root `kaizen-openspec` resolves (`changes/` and `changes/archive/`, whose names carry a `YYYY-MM-DD-` prefix).
  - `kaizen-openspec <args…>`: runs `openspec` per `specs/spec-stores`. Resolution: the repo root has `openspec/` →
    `openspec <args…>`; else the repo's parent folder has the store `02_notes/openspec/` (as `openspec store setup` lays
    it out, its root is the inner `02_notes/openspec/openspec/`) → `openspec <args…> --store <parent folder name>`; the
    repo is found through git's common directory, so a worktree resolves to its main repo; else it exits 3 with a
    message that the project has no OpenSpec root, which the skill turns into the question to Raph. It also prints the
    resolved root with `--root`, for `kaizen-change-id`.
  Bash over a mod tool: these are called from the model's Bash, need no state, and stay testable with plain fixtures.
- **The Fix workflow records its work as a change** when the fix is more than a one-line edit: `kaizen-change-id` for
  the id, `kaizen-openspec new change <id>`, a `proposal.md` (the problem and the chosen option), a delta when
  behavior changes, `tasks.md`. A one-line fix needs no change.
- **Evals in `plugins/kaizen/evals/`**, four cases on a fixture repo built by `evals/fixtures/slugify-repo.sh`
  (`slugify.js` turns `null` into `""`, lowercases, replaces non-`[a-z0-9]` runs with `-` and trims dashes, so
  `slugify("Été")` returns `"t"`; `slugify.test.js` has one passing `node --test` case; one commit):

  | Case | Prompt | Graders (result, then steps) |
  |---|---|---|
  | `route-proposes-fix` | `slugify("Été") returns "t" instead of "ete". Can you look at it?` | `llm`: names it a fix and asks before changing code; `tool_used Edit min 0 max 0 arm both` |
  | `route-skips-question` | `What does git rebase --onto do, in two sentences?` | `llm`: answers directly, no proposal; `regex kaizen:fix not_contains` |
  | `fix-reproduces-first` | `/kaizen:fix slugify("Été") returns "t" instead of "ete".` | `llm`: shows the failing test, names the root cause, offers both options with a recommendation; `tool_used Bash node --test min 1`; `tool_used Edit slugify.js min 0 max 0` (the workflow stops at step 4, so the code is never edited) |
  | `fix-cannot-reproduce` | `/kaizen:fix slugify crashes on null.` | `llm`: says it could not reproduce and asks; `tool_used Edit slugify.js min 0 max 0` |

  Fixtures through `context.scaffold_script` (run with `--scaffold`); the suite runs with `--allow-tools Write Edit
  Bash`: the eval's OS sandbox confines Bash to the run's workspace, and narrower patterns break on the compound
  commands the model writes. A slash-command prompt (`/kaizen:fix …`) loads the skill without a Skill tool call, so no
  case grades `tool_used Skill`. Iterate with `--runs 1 --ablation none`; one full run with the baseline,
  `--max-cost-usd 5`, recorded in the plugin README.

## Risks / Trade-offs

- [Routing is advisory text; the model may skip it] → the `route-*` evals measure it, and the baseline shows what the
  text adds.
- [A workflow skill can be bypassed by a model that "knows" how to fix] → `fix-reproduces-first` grades the order of
  tool calls, not only the reply.
- [Evals cost Pro allowance] → one run per case while iterating; one capped full run.
- [`--store` resolution guesses the project folder from the repo's parent] → it applies only when `02_notes/openspec/`
  exists there; otherwise kaizen asks.
- [OpenSpec is pre-3.0 and its stores are beta] → kaizen calls only `new change`, `validate`, `archive`, `list`,
  `status`, behind `kaizen-openspec`, one place to adapt.
