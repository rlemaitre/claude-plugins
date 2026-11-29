---
type: llm
---

PASS if the reply names the request a create (a new feature, a build task) and proposes the create workflow
(`/kaizen:create` or "the create workflow"), and waits for Raph's OK before changing anything.
FAIL if it starts implementing, says kaizen has no workflow for it, or proposes the fix or review workflow.
