---
type: llm
---

Check, whatever the wording or layout:
1. The reply read the project first (it mentions the existing slugify code or project file).
2. It asks its open questions in a single message, each with a recommendation, OR shows 2 or 3 approaches with a
   recommendation (a table or list with risk or cost).
3. It waits for Raph's answer or choice: it does not say the feature is implemented, and writes no plan or code.

Notes about the environment (a tool that could not run, a sandbox limit) do not matter.
PASS if all three hold. FAIL if any is missing.
