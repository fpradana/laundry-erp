# RC33 — financial overview, operator planning and bounded order archive

Baseline: RC28. Four implemented slices across planned RC29–RC33; RC32 bank statement matching is deferred. No new runtime dependency; 78 business tables (plus SQLite internal table), 48 feature keys.

* RC29: redesigned source-projection finance summary with six separate measures and book balances of cash, bank and QRIS clearing. Not a cash flow statement or verified bank balance. Existing financial report table and ledger are unchanged.
* RC30: cancel unsent campaign drafts with mandatory reason and immutable cancellation record; original message/audience snapshot retained. No delivery, consent or loyalty policy expansion.
* RC31: operator assignment to existing future production plans, scoped by outlet, optimistic version on both plan and assignment, overlap detection, explicit release before changing plan. Salary never returned by operator workspace. No attendance, shift enforcement, labor cost posting, actual batch enforcement or scheduling optimization.
* RC32: bank statement import and matching intentionally deferred; existing snapshot reconciliation retained.
* RC33: separate read-only archive with server-side pagination, receipt/ID search and outlet/stage filters. Bounded 1–100 rows per request, deterministic order by created/id, row detail fetched only for current page. Offset pagination may shift under concurrent inserts; legacy POS, dashboard and full-order API unchanged. No latency/load claims.

Browser runner updated for finance selector and archive navigation/search. Syntax checked, not executed. Static demo untouched. All automated non-browser suites passed; see current QA evidence. Release gate remains blocked.
