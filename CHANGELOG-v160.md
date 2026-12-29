# RC59–RC60 — Scope freeze proposal and acceptance evidence

- RC59: classify all 48 registered feature flags exactly once into proposed core, conditional and excluded categories. This is a review register, not a change to defaults, permissions or runtime availability. No formal scope/design freeze approval.
- RC60: new `tools/acceptance.cjs` produces a source-bound synthetic-pilot readiness assessment separate from the existing technical release gate. Seven manual evidence categories; duplicate/unknown records, stale fingerprints, missing/tampered evidence and unsafe relative paths cannot satisfy the assessment. Evidence completion never approves release or real-data use.
- Login/sidebar display RC60. Historical RC58 test markup checks updated for current version.
- Added acceptance regression suite, with synthetic positive and negative evidence fixtures. Actual human reviews remain pending.
- Existing browser runner attempted in this environment; see QA evidence for actual result.
- No database schema, business workflows, feature defaults or static-demo changes. No cloud services.

Actual RC60 regression: 56/56 non-browser suites passed. Browser attempted using system Chromium and failed at navigation with ERR_BLOCKED_BY_ADMINISTRATOR; no UI workflow executed. Source fingerprint before/after matched. The technical gate and acceptance assessment are BLOCKED.
