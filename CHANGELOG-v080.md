# v0.80 — Fresh & Fabric operational experience

Baseline v0.76. Four incremental UI milestones; no server API or schema change. Legacy static-demo remains byte-identical.

- v0.77: laundry-specific POS catalog tiles (derived from real service records); machine cards (washer/dryer, active batch state), live capacity estimate for batch selection, fabric label treatment. Clicking a service adds a line or increments an existing matching line. Server validation remains authoritative. Machine load is not shown if unavailable.
- v0.78: responsive catalog/machine layout, mobile navigation and controls, horizontally scrollable tables, sticky mobile modal footer. Motion: 140 ms outgoing content, 400 ms entrance/drawer, short drum animation, skeleton and save toast; reduced-motion media query. Browser history navigation supported for permitted routes.
- v0.79: table search, full-header sort, pagination 15/30/60 on eligible read-only-data tables (action buttons are preserved); tables containing inputs and scanner-tag workspace excluded. Monetary and simple quantity sort numeric; dates and mixed display cells sort as text. Order detail side drawer retains printing. Inline native input validation and required markers on initial modal fields; server errors still general form banner.
- v0.80: financial position summary (assets, liabilities, provisional result, balance difference and exception count); retains source-projection caveat. Removed duplicate financial KPI display. No new accounting rules or ledger migration.

## Validation
- npm test exit 0. Previous reported 426 scenarios + 11 pure UI tests = 437 scenarios. UI suite 26/26; not browser tests. One fixture updated to include the report balance difference field; final complete suite passed.
- server and static-demo directories byte-identical to v0.76 (`QA-integrity-v080.txt`).
- Chromium smoke attempt blocked on initial navigation (`ERR_BLOCKED_BY_ADMINISTRATOR`, QA-browser-v080.txt). No screenshot evidence; actual desktop/mobile layout, animation, browser event handling and accessibility remain unverified. Local test script included, not yet verified beyond initial navigation.
- Existing gaps persist: field-level API authorization, order price editing, immutable GL, portal security and full feature parity. Not production-ready; no design freeze or release freeze.
