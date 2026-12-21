# Design

## Answers (2026-12-21)

- Refuse an id with no `NNNN-` prefix: yes, every change in Raph's stores is numbered.
- Approach A: the guard lives in `kaizen-openspec`, not in a Bash hook.

## Choice

On `new change <id>`, the wrapper strips the `NNNN-` prefix to get the slug, runs `kaizen-change-id <slug>` and
compares. The number is still computed in one place, so the two scripts cannot drift. `kaizen-change-id` calls only
`kaizen-openspec --root`, which skips the guard, so there is no loop.

An id with no prefix is refused before `kaizen-change-id` runs; a slug that is not kebab-case is refused by
`kaizen-change-id` itself (exit 2), and the wrapper passes that exit on.

Known gap: a direct `openspec new change` call skips the guard.
