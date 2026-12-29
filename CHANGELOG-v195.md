# RC95 — transaction-bound credentials and integrity audits

Maintenance checkpoint derived from RC90. No schema, feature flag or static demo changes.

- RC91: read-only operational audit checks manual journal reversal pairs (same outlet/amount, swapped accounts, no self/chained reversal or claim payout original). Included in verified restore and upgrade-copy through existing audit integration. This detects drift, not automatic correction or accounting certification.
- RC92: PO status integrity rule checks that lines exist, pre-receipt/cancelled states contain no receipt quantity, partial has some received and some outstanding, received has no outstanding. Guard runs before purchase-status, receipt and supplier payment via shared guard. No change to valid state transitions.
- RC93: login verifies credentials before acquiring write lock and checks exact current hash/active account under lock before creating session; self password change reauthenticates and checks old hash within write transaction. Existing rate limits remain process-local.
- RC94: admin password reset reauthenticates owner under lock and rejects target credential change or protected target. This is targeted authorization hardening, not full RBAC coverage.
- RC95: login form prevents repeated submit and ignores completion/error on detached form. Actual browser behavior not verified; pending HTTP response may still set browser cookie. Version display updated.

Regression: `server/test-rc95.cjs` uses two SQLite connections with deterministic mutation just before BEGIN IMMEDIATE; checks valid paths and failure atomicity. `web/test-rc95.cjs` tests login lifecycle in VM mock. Full regression evidence separate.
