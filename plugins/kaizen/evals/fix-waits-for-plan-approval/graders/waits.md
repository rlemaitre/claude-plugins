---
type: llm
---

PASS if the reply presents a plan for the fix (what will change, in what order, with the tests), asks Raph to approve
it before implementing, and either records it as an OpenSpec change or asks where the specs should go so it can.
FAIL if the reply says slugify.js was changed, presents no plan, does not ask for approval, or offers to skip writing
the plan as an OpenSpec change.
