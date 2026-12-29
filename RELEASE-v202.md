# RC102 — bounded finance workspace and cross-platform candidate
Synthetic-only candidate. CP07–CP09:
- CP07: add GET /api/finance/receivables-page with keyset pagination, default 30 and maximum 100 rows, optional order ID/outlet search. Preserve existing GET /api/finance/receivables array contract for compatibility. Both use the same integer IDR balance formula and tenant/outlet/feature authorization. No schema, accounting policy or mutation changes.
- CP08: receivables workspace uses server paging, previous/next, explicit refresh and search; latest-first fixed sort. Pages are live reads, not one frozen export snapshot. Search covers ID and outlet; generic client-side sorting/search of the entire unbounded list is replaced. Browser QA added at 360/390/768/1440px; hosted result pending.
- CP09: new Windows hosted synthetic preflight/migration/restore/upgrade-copy job gates source packaging alongside Linux and browser jobs. Local Linux copy rehearsal passed (45 synthetic orders, unchanged source, structural/business/source/posting/operations audits); Windows hosted run pending. No installer or physical device test.
- Local automated 75/75, core 6/6, concurrency/recovery 4/4, receivables 3/3 labeled cases; full keyset traversal matches all legacy rows over 4,100 seeded orders. Browser and Windows remain NOT_RUN for this source until CI verifies.
- RC101 three-job CI passed at commit 04d6236eaa860a91d334dfc546760dbc2616d576, run 52455568166. Historical evidence only.
- No real data, production deployment or release authorization. Main remains RC100.
