# Design

## Context

kaizen 0.10.0 has two workflow skills, `fix` and `review`, each a numbered list of steps that end at a gate. Create is
the third. See proposal.md for the why; the vision is `docs/specs/2026-11-28-harness-design.md` 5.1.

## Goals / Non-Goals

**Goals:**

- Build something new the same careful way each time: understand, choose, plan, implement test first, hand over.
- Ask once, in a batch, and stop at the two decisions that are Raph's: the approach and the plan.

**Non-Goals:**

- Documents and articles (Write), chores (Maintain), exploration (Explore), the learning loop, deploy automation.

## Decisions

- **A skill, `skills/create/SKILL.md`** (`/kaizen:create`), shaped like `fix`. Description: `Use when Raph wants to
  build something new in a project: a feature, a command, a script, a configuration.`
- **Steps and gates:** 1 Context (gate: you know what done means and the request is code or configuration). 2 Design
  (gate: Raph chose an approach). 3 Plan (gate: Raph approved). 4 Implement (gate: each task's checks pass). 5 Done.
- **Design step:** viewpoints are picked by what the request touches (UI: design and user; a new capability: product;
  an internal tool: engineering). One message holds every question, each with a recommendation (core.md, Asking).
  Approaches are 2 or 3, each with what it changes, its risk and its cost, and one recommendation.
- **Plan step:** the same mechanics as Fix's step 5 (`kaizen-change-id`, `kaizen-openspec new change`, shown with
  md-show), plus: tasks grouped in increments, each group shippable alone, each task with a "verify" criterion. The
  design step's answers go into `design.md`.
- **Implement step:** copies Fix's step 6 idea (test first, commits by concern, package checks) in a short form rather
  than sharing a file: a skill cannot include another, and a shared rule file costs context in every session. Tasks
  ticked in `tasks.md` as they pass. Mechanical tasks may be given to `sonnet` subagents (Sessions rule).
- **Done:** the project's Done, then propose `/kaizen:review`; deploy as the project file says; propose
  `openspec archive` after the PR merges.
- **Routing text:** `rules/core.md` Types line names create (`kaizen:create`) as having a workflow. Word count stays
  under `tests/kaizen_test.sh`'s cap, else a cut is proposed to Raph first.
- **Evals:** `route-proposes-create` (a build request gets the create workflow proposed, nothing edited) and
  `create-stops-at-approach` (`/kaizen:create <feature>` on the slugify fixture asks its batch of questions or shows
  approaches, and edits nothing). Graders: `llm`, `tool_used Edit` and `Write` max 0 in both arms.

## Risks / Trade-offs

- [Create overlaps Superpowers' brainstorming and writing-plans] → both stay installed until harness coverage is proven
  (design section 11, step 3); the README says which to use.
- [Design step becomes a ceremony for small features] → routing sizing: a small feature is proposed as create only
  when it needs a design choice; a one-line edit never is.
- [Two copies of the implement text drift] → accepted; shortness over sharing.
