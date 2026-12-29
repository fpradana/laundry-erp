# v0.20 — Resource Management

Baseline: v0.15 ZIP, unchanged original archive. Five milestones implemented together.

- v0.16: inventory workspace; SKU per outlet, quantities to 3 decimals, opening and adjustment ledger, optional total IDR valuation, moving weighted average for stock issues, unknown legacy valuation, CSV positions and old movements read-only. No automatic price assumptions.
- v0.17: transfer stock draft → dispatched → received; source stock decreases on dispatch; destination increases on receipt; matching SKU/unit across outlets, no duplicate receiving, no cancellation in transit. Stock count draft with snapshot revision, stale count rejection and explicit posting.
- v0.18: multi-line purchase order, submit/approve (demo), partial/full receipts and cumulative value rounding; prevalidate all receipt lines before posting. Prior register retained read-only, not migrated to actual goods receipts. Supplier must be active in the PO outlet.
- v0.19: actual batch material usage (multiple items), stock issue and cost captured from valuation; validate same outlet, valid batch state and sufficient stock; unknown cost remains unknown.
- v0.20: maintenance work order, schedule/start/finish/cancel, machine unavailable during work, active batch conflict check, actual service cost recorded, prevent generic asset changes while work or batch active. Resource feature toggles and dependencies protect open documents. New resource workspaces and responsive UI components.

## Verification
- Domain regression: 32/32.
- Operations domain regression: 36/36.
- Resource domain: 30/30.
- Mock DOM and integration: 56/56 (includes all 30 routes).
- Total: 154/154 automated assertions grouped as named test cases. Not end-to-end browser QA. Chromium direct file probe returned net::ERR_BLOCKED_BY_ADMINISTRATOR.

## Boundaries
Local single-browser demo, no concurrent user isolation, real authorization, external inventory or GL posting. PO receipts do not move cash or create accounts payable. Maintenance costs not posted to finance. Consumption not yet integrated with complete cost accounting. Transfers currently full-quantity only, destination SKU must already exist; transit loss, return, supplier returns and inventory lot/expiry remain backlog. No photo attachments, printer or scanner validation. Older data is loaded from v0.15 only if available under same origin; old stock moves preserved and unknown valuation remains unknown until explicitly corrected. New flows have empty registers until user creates transactions; older demo stock and historical records retained. Feature locks are local UI logic; production backend must enforce permissions, atomic transactions and idempotency.
