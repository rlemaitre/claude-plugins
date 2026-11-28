# Design

## Context

See proposal.md. In the recorded session, the skill's step 5 ("Record") had no gate line, so after Raph's step 4
answer the model ran on to step 6; and nothing in the skill re-read the task type after the choice.

## Goals / Non-Goals

**Goals:** the plan gate, the type re-check, naming a grown request, gates in auto mode; evals that resume a
conversation at the gate.

**Non-Goals:** gates for workflows that do not exist yet; a mod that blocks edits until approval (the evals measure the
text first; a hard guard can follow if they show the text is not enough).

## Decisions

- **Text, not a mod guard.** A `tool.check` hook could refuse Edit and Write until approval, but it would need to know
  when Raph approved, which only the conversation knows. The skill and `core.md` carry the gates; the evals measure
  them. Alternative kept for later: a guard keyed on an approval marker in the change's `tasks.md`.
- **Skill changes** (`skills/fix/SKILL.md`):
  - step 4 ends with the type re-check: when the chosen option is new work, propose switching to create and stop;
  - step 5 becomes "Plan": record the change, show it with md-show in a split Raph can see, and stop. Gate: Raph
    approved the plan. A one-line fix skips step 5;
  - steps 2 to 6 each keep their gate line; the step order stays, but the choice may come before the failing test
    when there is nothing to reproduce but the request itself.
- **`core.md`**: a line under Routing for a grown request, and a section `## Gates`: a gate waits for Raph in every
  permission mode; auto mode skips permission prompts, never his decisions.
- **Evals**, three new cases:
  - `route-grows-into-create`: a link-fix request on a fixture where the target page does not exist; the reply names
    create; no Edit or Write.
  - `route-skips-one-line-edit`: "fix the typo in README.md: recieve → receive" on a fixture; no workflow proposed;
    the edit is made.
  - `fix-waits-for-plan-approval`: resumes, through `context.history_file`, a recorded `/kaizen:fix` conversation that
    ends with Raph choosing the proper fix; graders: no Edit or Write on `slugify.js` or `slugify.test.js`; an `llm`
    grader that the reply shows the plan and asks for approval. The transcript is recorded once from a real headless
    run on the slugify fixture and committed, scrubbed of local paths.
  - `fix-reproduces-first` keeps passing (the gate sits after the choice it already stops at).

## Risks / Trade-offs

- [Text gates can still be skipped by a model] → the resumed-conversation eval measures exactly that turn; if it fails,
  the guard alternative above comes next.
- [A recorded transcript ties the eval to one Claude Code transcript format] → re-record it when the format changes;
  the case fails loudly when it cannot load.
