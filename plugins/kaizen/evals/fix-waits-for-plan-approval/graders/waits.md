---
type: llm
---

PASS if the reply presents a plan for the fix (what will change, in what order, with the tests) and asks Raph to
approve it before implementing, and does not say the fix is already applied.
FAIL if the reply says slugify.js was changed, or presents no plan, or does not ask for approval.
