# v0.71–v0.75 — Premium workspace foundation

- v0.71: design tokens, typography, cards, tables, buttons, focus, mobile styles and reduced motion.
- v0.72: grouped permission-filtered sidebar with search and desktop collapse, mobile overlay, refresh-safe hash routing, account header. Browser back/forward handling is not yet implemented.
- v0.73: live enterprise outlet dashboard, outlet filter, active workload progress bars, overdue drilldown; scope is still the existing server authorization. No time-series analytics yet.
- v0.74: POS estimate for manual discount, points, optional tax and deposit; voucher prices deferred to server. Detail / printable order summary. Metadata edit (due, priority, notes) for received orders only. Existing line items, prices, customer, payment and accounting are unchanged. No full financial order editor. Legacy orders without commercial metadata cannot use edit.
- v0.75: filtered list and horizontal production Kanban with SLA indicators and stage actions; QC uses existing checklist. No drag-and-drop or operator assignment yet.

New API: POST `/api/orders/:id/edit` with `{version,due,priority,notes}`. Requires orders editor, tenant/outlet authorization, future due date, received stage, no active batch/delivery/manifest, valid metadata, CSRF and idempotency key. Existing optimistic version check applies. Audit event `order.edit`; no schema change. Server remains source of truth. Existing feature flags and static demo preserved.

QA: full regression, 9 new HTTP scenarios, 10 pure UI function tests. No visual or real browser validation because local navigation returned ERR_BLOCKED_BY_ADMINISTRATOR. No Windows validation, penetration test or readiness claim. The receipt is a printable order summary, not verified against physical printers or a formal fiscal receipt. UI hides amounts without payment permission; existing order read API still includes amounts, so field-level data authorization is a separate security backlog item.
