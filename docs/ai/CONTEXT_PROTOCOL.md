# Universal context protocol

Apply to every remote task; keep context bounded without cutting correctness.

1. **Contract**: goal, branch/ref, scope, prohibited changes, invariants, exact acceptance checks.
2. **Discover**: locate the task's entry points and direct callers, then read full functions and related tests. Avoid whole-repo dumps.
3. **Select**: always include repo's own instructions. Add 1–3 task-relevant skills, not all skills by default.
4. **Plan**: short edit path and regression blast radius. Preserve money/security audit and negative paths.
5. **Execute**: smallest complete diff; reuse existing utilities; stop repeated failed commands after bounded attempts.
6. **Verify**: run targeted tests and type/static checks. Report failures and unrun checks honestly.
7. **Handoff**: branch, HEAD, changed paths, PASS/FAIL/NOT_RUN, CI pending state, release gate, next step.

Never use context shortening to skip mandatory tests, critical validation, code review, or release policy. Actual token savings require measured prompt/output tokens with comparable tasks and model settings. File/byte counts are not token benchmarks.
