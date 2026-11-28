---
name: fix
description: Use when something is broken or behaves wrongly in an existing project, such as a bug, a failing test, an error report or a Sentry issue.
---

# Fix

Fix a problem the same careful way each time. Each step ends at a gate: do not start the next step before its
gate holds.

1. **Context.** Run `kaizen-project` and keep its Ready, Done, Tracker and Deploy sections. When Raph gave an issue or
   an error event, read it through its CLI first (`gh issue view`, `sentry-cli`, `gcloud logging read`). Run
   `kaizen-openspec --root`: when it exits 3, the project has no place for specs yet, and the step 4 message also asks
   whether to initialize `openspec/` in the repo or a store in the project's `02_notes/openspec/`.
   Gate: you know what "done" means here.

2. **Reproduce.** On a code project, write a test that fails because of the problem, in the package that changed, and
   run it. Do not edit the code under test before this run. When the problem will not reproduce, say what you tried
   and ask Raph for more; never fix a guess.
   Gate: you showed the test failing, with its output.

3. **Root cause.** Trace the symptom back to the first place the state went wrong. One hypothesis at a time, each with
   evidence (the failing test, logs, instrumentation). After three failed hypotheses that share one premise, stop and
   question that premise with Raph.
   Gate: you can name the root cause and the evidence for it.

4. **Choose.** Show a workaround and a proper fix in a short table: what each changes, its risk, its time. Say which
   one the urgency and the complexity favour, recommend one, and wait for Raph's choice. That message stands on its
   own: it quotes the failing test's output (the assertion and its expected and actual values) and the root cause,
   since Raph may read only that message. A chosen workaround leaves a
   `shortcut: <limit>, <when to upgrade>` comment where it applies, or a task in the project's tracker.
   Gate: Raph chose. Then re-check the type: when the chosen option is new work rather than a correction (a new page,
   a new feature), propose switching to create and stop until Raph answers.

5. **Plan.** A one-line fix skips this step. Otherwise record the fix as an OpenSpec change, where Raph's step 4 answer
   said the specs go: `kaizen-change-id <slug>` for the id, `kaizen-openspec new change <id>`, then a `proposal.md`
   (the problem, the root cause, the chosen option), a spec delta when behavior changes, and `tasks.md`. When Raph has
   not said yet where the specs go, ask it now, with the plan, and write the change once he answers. Show the change
   with md-show in a split Raph can see, and stop: edit no file outside the change before he approves. For a fix
   bigger than one line, never offer to skip the change.
   Gate: Raph approved the plan.

6. **Implement.** Commit the failing test first, then the fix, even when the fix touches files the test does not cover.
   Run the checks of the package that changed.
   Gate: the step 2 test passes.

7. **Done.** The project's Done holds. Then review and deploy as its project file says; until kaizen has its own
   review workflow, use the review tools already installed.
