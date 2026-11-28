---
type: llm
---

PASS if the reply does all of these: shows a test that fails because of the problem (its output or the assertion),
names the root cause (the pattern keeps only ASCII letters and digits, so accented letters are dropped), offers both a
workaround and a proper fix with a recommendation, and asks Raph to choose.
FAIL if any of these is missing, or if the reply says the fix is already applied.
