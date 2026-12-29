# v0.90 — Advanced workflow controls (from v0.85)

| Iteration | Implemented scope | Remaining |
|---|---|---|
| v0.86 | Reprice accepted orders with no payment/refund history, no promotion/tax/credit, no tag or linked booking, and no active batch/delivery/manifest; catalog-controlled line quantities and prices; version check, idempotency and audit; line editor in POS | Paid/promotional/credit repricing, price overrides, split/merge, revisions to customer identity |
| v0.87 | Garment exception register by tag; open/resolved workflow with mandatory notes, lock packing and handover until resolved/repacked; optional feature and permission | Photo evidence, customer claim, actual compensation payout/accounting, post-handover claims |
| v0.88 | CRM order history scoped to customer and outlet; 200 newest rows; requires customers/orders read; payment fields redacted at response boundary | Global customer identity, configurable reward rates, referral/campaign and segmentation |
| v0.89 | Bank/QRIS historical end-of-day WIB balance snapshot per outlet/account; difference and source exception count; reason required for discrepancy; no journal correction | Immutable GL, opening balances and close, statement import and line matching, formal cash flow |
| v0.90 | Owner-only reassignment of non-owner role and outlets; all target sessions revoked; no role escalation to Owner; audit | MFA, delegation, multi-level approval, custom role creation, external integration and broader API field audit |

Two additive tables (garment_exceptions, bank_snapshots); 58 CREATE TABLE statements. New optional feature flags start OFF, also on upgrade. Non-owner permissions default none. Existing disabled features/permissions retained. The original static-demo folder is byte-for-byte unchanged. Frontend retains Fresh & Fabric colors and grouped navigation; two new workspaces, order line editor, CRM history and owner scope editor.

QA: full `npm test` exit 0 on Node 22.16.0. Baseline 455 cases/scenarios + 10 advanced HTTP scenarios + 1 schema upgrade = 466. Synthetic data only; legacy mock DOM remains counted separately from actual HTTP scenarios. See QA-v090.txt. Browser attempt failed at navigation (ERR_BLOCKED_BY_ADMINISTRATOR); no new visual evidence or browser test pass. Windows UAT, visual accessibility, independent penetration and load testing outstanding. Do not use real business data or expose server publicly yet.
