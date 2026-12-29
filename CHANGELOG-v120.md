# RC15–RC20 — Controlled posting and operational planning

Baseline RC14, no change to original checkpoint or static demo. Fresh & Fabric retained. Three additional full-stack workspaces using existing feature keys (47); five additive application tables (72 excluding SQLite internal tables).

| checkpoint | delivered scope |
|---|---|
| RC15 | Owner-reviewed opt-in append-only journal posting, posted balances and historical WIB cutoff. Partial accounting maturity. |
| RC16 | One-order machine planning slot with capacity and overlap checks; stale reservation indicators. Advisory, not actual batch lock. |
| RC17 | Loyalty overview and immutable referral register, owner registration before first order; no automatic rewards. |
| RC18 | Commercial visibility: membership tier, points and completed order counts; no automated campaigns or new payment integrations. Partial. |
| RC19 | Role/tenant guards, transaction rollback on source drift or closed-period posting, ledger integrity report. No independent penetration or load test. |
| RC20 | Additive upgrade test, automated regression, remaining-gap register and release package. Not a freeze. |

QA: 33 non-browser suites passed via UAT runner; 520 scenarios/cases (512 baseline + 7 HTTP + 1 upgrade). Browser NOT_RUN, latest previously passed browser evidence RC6 only. New screens require future browser QA. See RELEASE-v120.md and GAP-REGISTER-v120.md.
