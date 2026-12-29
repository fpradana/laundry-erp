# v0.95 — Financial controls & UAT readiness

## v0.91 Financial controls (partial)
- Manual journal reversal preserves original, swaps debit/credit at current timestamp, records reason and reference, blocks duplicate/reversal-of-reversal.
- Historical WIB outlet snapshots preserve account balances, count and digest of source journal rows and current outlet-level exceptions. Compare current projection against stored digest; detect historical drift. Not period closing or an immutable general ledger.
## v0.92 Operational exception handling (partial)
- Post-handover claims with type, description, resolution, audit and outlet/tenant checks. One open claim per order. Claim does not reopen order or post compensation. Existing pre-handover garment exceptions remain unchanged.
## v0.93 Commercial refinement (partial)
- Segments from completed orders, latest order creation date, visit count: no completed order, dormant >=60 days, repeat >=3 visits, active otherwise. Amount visible only to payments viewers/editors. No automated campaign, contact export, configurable loyalty or marketing consent engine.
## v0.94 Permission and feature audit (configuration-level)
- Owner-only tenant report listing registered flags, role configuration, module-level access after flags, and account outlet counts. Does not certify every endpoint/field permission. Three optional features and dependency guards, default off and non-owner default none. Claims cannot be disabled with open cases.
## v0.95 UAT kit
- 22 independent automated suites run via tools/uat.cjs; log per suite, summary JSON, exit status. Optional browser suite explicitly reports failure. Windows command included, not executed on Windows here. New HTTP 9/9, upgrade 1/1, full 476 cases/scenarios. Browser blocked at first navigation. 61 tables, 45 feature keys, static demo unchanged. No feature/design freeze.
