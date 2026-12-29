# v0.55 — Operations and resource backend

Baseline: v0.50, separate static demo unchanged (42 routes). Ten new authenticated resource workspaces, 13 additive SQLite tables (37 total), ten new feature permissions. Existing static and commercial functions remain. Development only, not production ready.

| Iteration | Implemented |
|---|---|
| 0.51 | Machine registry, washer/dryer batches, capacity checks, transactional stage advancement, active machine/order locks. Batch kg-only; existing manual production remains available for non-batched orders. |
| 0.52 | Garment labels with Code 39 print layout and keyboard-search, packing/issue status, existing QC/rewash, manual pickup/delivery schedule and proof, settlement/packing checks on delivery. |
| 0.53 | Outlet SKU, milliunit quantity, integer IDR stock valuation, weighted-average issues, quantity/value ledger and batch material consumption. |
| 0.54 | Same-SKU/same-unit two-phase transfer with value in transit; stock count snapshot/version checks, posting/cancellation. |
| 0.55 | Outlet supplier, multiline PO, submit/approve/receive lifecycle, partial receipts, machine maintenance scheduling, actual cost, machine locks. |

Security: tenant-scoped SQL, server outlet checks, per-feature viewer/editor, feature dependency and open-document guards, existing CSRF/idempotency and atomic transaction. New features enabled for Owner by default, non-owner permission defaults none. Transfers require access to both outlets. Related read permissions are needed to populate dropdowns in the UI. PO approval currently uses the same procurement editor permission (no maker-checker). API and UI remain local only.

QA: existing 353 cases retained + 17 resource HTTP scenarios + 1 v0.50 upgrade = 371 passing cases. Static directory diff exit 0. Chromium navigation returned ERR_BLOCKED_BY_ADMINISTRATOR; no successful visual/browser test. Windows scripts not tested on Windows. New scripts checked for JavaScript syntax.

Limitations: no automatic machine telemetry, assignment by operator, mixed pcs/kg batches, item-photo upload, QR code, hardware validation, courier routing, delivery price posting, real GPS or notifications, stock returns/loss/writeoff workflow, UOM conversion, supplier payables/GL, automated maintenance recurrence, maker-checker, formal print design QA. Static historical inventory and operational records not migrated; do not enter live data yet. Cost opening balances must be confirmed manually; zero-valued stock only when intentionally entered. Resource status actions are serialized and guarded; a full concurrency/load/security audit is outstanding. No formal production-costing or accounting backend yet.
