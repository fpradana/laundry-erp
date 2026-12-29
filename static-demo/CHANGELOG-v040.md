# v0.40 — Enterprise network and access preview

Baseline: v0.35. Separate local static project; storage key v040 with v035 migration fallback. No external services.

| Milestone | Implemented |
|---|---|
| v0.36 | Outlet directory; region, outlet type, address, partner assignment. |
| v0.37 | Franchise register, monthly illustrative royalty, central production manifest with source/hub handoff and return to QC. |
| v0.38 | Demo user directory, fixed role names, configurable permission matrix and outlet scope. |
| v0.39 | Optional PO/payroll maker-checker, source snapshots, rejection/re-submission, integrated approval posting. |
| v0.40 | Scoped role dashboards, route restrictions for role preview, module switches and active-document locks. |

## Operating instructions
1. Open index.html; existing v0.35 local data can be migrated when accessible to the same browser origin. Otherwise fresh demo data is used. Backup before changing versions.
2. Jaringan outlet: configure BSD as Hub; create a region and franchise partner, assign retail outlets. Franchise & royalti shows estimates based on completed orders with completion timestamps, using current partner rate and pre-tax revenue.
3. Central production: create a manifest for an order at Diterima, ship to hub, receive, mark production complete, send back, accept at source. Return transitions order to QC; the original billing outlet does not change. Active manifests block local advance/edit/cancel, new batch and pickup scheduling. Hub production is a manual milestone, not integration with hub machine capacity, material consumption or batch costing.
4. Akun & hak akses: edit demo account outlet assignments and four permission categories. Switch actor using the header selector; non-owner gets scoped dashboard and permitted central/approval workspaces, not full access to legacy modules. The selector deliberately allows returning to Owner without authentication.
5. Approval center: turn on PO or payroll policy (source module must be active). For a submitted PO or draft payroll, create an approval request. Switch to a different permitted actor for the outlet, review snapshot, approve or reject. Direct source approval is blocked while policy is enabled. A changed document must be rejected and re-submitted. The source domain validates posting; failure leaves request pending. Default policies OFF to preserve prior workflow.
6. Feature management: disabling central/network while a manifest is open, or approval/source modules while an approval policy is active, is blocked. Close manifests / resolve requests and disable policy first. Data retained.

## QA
- 210 domain tests (32 core + 36 operations + 30 resources + 35 commercial + 33 workforce + 26 accounting + 18 enterprise) and 87 mocked DOM/integration tests = 297 passing cases, rerun this checkpoint. See QA-*.txt.
- 42 routes registered and exercised through mock DOM. Browser navigation was blocked (ERR_BLOCKED_BY_ADMINISTRATOR on file URL); browser interactions, visual quality, mobile and accessibility not verified.
- Local-only role preview is NOT secure authorization. Storage, functions and role selection are accessible in the browser. Never use real customer or financial data. No tenant isolation, auth, server API, immutable audit or production-grade permissions. Royalty is an estimate, not a receivable, contractual billing or journal; historical rates and partner assignments are not snapshotted. No loss/damage/exception workflow in hub manifests. Approval policies currently only one step, PO/payroll; not configurable thresholds or multi-stage delegation. No backend or real payment integration. Earlier accounting limitations remain.
