# v0.65 Enterprise backend checkpoint

Based on v0.60. Static demo is byte-identical. All changes are additive to the SQLite schema (9 new tables), six feature keys and six web workspaces. No deployment or paid services.

- v0.61: region master and outlet profiles (retail/hub, region, partner, address), scoped network directory. Owner configures master data.
- v0.62: partner and royalty snapshot (closed UTC calendar month, completed order pre-tax total, current affiliation/rate, source IDs, one snapshot per outlet/month). Manifest with order locks, origin-to-hub handoffs and return to origin QC. Hub processing is manual, not linked to hub machine capacity, labor, or materials. Origin retains billing.
- v0.63: optional per-kind minimum approval threshold for purchase orders and payroll; authenticated submitter and checker must differ. Snapshot validation, rejection with reason, re-submission, direct approval guard and active-policy feature lock. The submitter need not be the original document creator. No multi-level approval/delegation yet. Existing policy default is off.
- v0.64: owner-only authenticated outbox listing and idempotent acknowledgement per event/consumer. No webhook delivery, outbound network calls, external API keys, retry scheduler or signed payload yet.
- v0.65: scoped per-outlet dashboard with metrics filtered by permissions, new workspaces, existing RBAC/feature toggles extended. Royalty and event management are owner-only.

New permissions default none for non-owner. Integration depends on outbox (if previously disabled, integration is initialized disabled). Existing features and permissions preserved. Feature toggles do not delete historical data. The core regression test now checks dependency enforcement before disabling outbox.

QA: 297 legacy domain/mock DOM cases + 31 core HTTP + 20 commercial HTTP + 17 resource HTTP + 11 finance HTTP + 9 enterprise HTTP + 4 master migration + 4 schema upgrades = 393 scenarios/cases. Browser navigation blocked by ERR_BLOCKED_BY_ADMINISTRATOR. JS syntax checks do not establish UI usability. No Windows test or independent security audit. See QA-v065.txt and QA-browser-v065.txt. Internal development only.
