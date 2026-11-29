---
name: create
description: Use when Raph wants to build something new in a project: a feature, a command, a script or a configuration.
---

# Create

Build something new the same careful way each time. Each step ends at a gate: do not start the next step before its
gate holds. Edit no file outside the OpenSpec change before step 3 is approved.

1. **Context.** Run `kaizen-project` and keep its Ready, Done, Tracker and Deploy sections. Read the issue when Raph
   gave one (`gh issue view`), and the code the feature touches or resembles. Run `kaizen-openspec --root`: when it
   exits 3, the project has no place for specs yet, so step 3 also asks whether to initialize `openspec/` in the repo
   or a store in the project's `02_notes/openspec/`. A document or an article is a write task: say kaizen has no
   workflow for it yet and work as usual.
   Gate: you know what "done" means here and the request is code or configuration.

2. **Design.** Pick the 1 to 3 viewpoints that apply (design, product, user, engineering). Send every question in one
   message, each with your recommendation, so "yes" is a full answer. Once answered, show 2 or 3 approaches in a short
   table: what each changes, its risk, its cost. Recommend one and wait for Raph's choice. That message stands on its
   own, since Raph may read only it.
   Gate: Raph chose an approach.

3. **Plan.** Record the work as an OpenSpec change, where Raph said the specs go: `kaizen-change-id <slug>` for the
   id, `kaizen-openspec new change <id>`, then `proposal.md`, a spec delta, `design.md` (the step 2 answers and the
   choice) and `tasks.md`. Split the tasks into increments, each shippable alone as a commit or a PR, and give each
   task a "verify" criterion. Show its `proposal.md` with kaizen's `show` tool (the Docs tab lists
   the other files), and stop.
   Gate: Raph approved the plan.

4. **Implement.** One task at a time. A non-trivial task gets a short plan first. Write the test and run it to see it
   fail before the code, then write the code, then run the checks of the package that changed. Commit by concern and
   tick the task in `tasks.md`. A mechanical task may go to a `sonnet` subagent, briefed with the Simplicity rule.
   Gate: the task's verify criterion holds.

5. **Done.** The project's Done holds. Then propose `/kaizen:review` on the branch, deploy as the project file says,
   and propose `openspec archive <id> --yes` once the PR is merged.
