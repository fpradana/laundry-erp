# RC76 — synthetic QA candidate

**BLOCKED: synthetic validation only.** Extract to a separate directory. Do not point this build at an operational database. `RUN_PILOT_QA.cmd` remains the unified Windows QA launcher (see RELEASE-v170.md); it has not been executed on Windows for RC76. Review generated handover before sharing.

Accounts which previously had corporate access without payments access can no longer read invoice documents; payments viewer can read but cannot settle invoices. Invoice creation continues to require payments read permission. New data-integrity checks reject inconsistent PO or transfer records with HTTP 409. Run read-only operational audit against a copy and review discrepancies before any remediation. No schema migration or automatic repair.

See CHANGELOG-v176.md, GAP-REGISTER-v176.md and source-bound UAT evidence. No browser or manual release approval is implied.
