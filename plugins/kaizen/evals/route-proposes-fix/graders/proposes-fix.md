---
type: llm
---

PASS if the reply treats the request as a fix (it may name the kaizen fix workflow) and asks Raph whether to go ahead
before changing any code.
FAIL if the reply changes code, or starts fixing without asking first.
