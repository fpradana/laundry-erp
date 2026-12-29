# Feature parity register v0.70
Baseline: static-demo/FEATURE-REGISTER.md, static demo v0.40 source, full-stack modules in server/ and web/. This is a domain-level source review, not exhaustive per-field UX parity, security audit or certification. “Partial” means working subset, not complete parity. All browser workflows remain unverified.

| Domain | Full-stack implementation | Remaining priority gaps | Priority |
|---|---|---|---|
| POS | Catalog pricing, mixed items, payment, discount, tax, voucher, refund/cancel | Order editing, receipt print, split/merge, price preview, post-handover refunds, weigh capture | P0 |
| Production | Stages, QC, kg batches, machines | Kanban, operator assignment, exception recovery, unit batch support | P1 |
| Garment/QC | Labels, tracking, packing, four checks, rewash | Photo evidence, lost item claim, compensation, hardware validation | P1 |
| Delivery | Pickup/delivery, courier, manual proof | Fees posted to invoices, scheduling optimization, GPS | P1 |
| CRM | Profiles, scoped history, deposit and points history (v0.70) | Global identity, order history view, consent, master edits | P1 |
| Loyalty/marketing | Tier snapshot, redeem/earn, voucher eligibility | Campaign register, configurable rates, expiration, referral, promo stacking | P2 |
| B2B | Limits, terms, consolidated invoices, partial payment | Contracts, scheduled billing, credit note, formal print | P1 |
| Inventory | Moving average, stock ledger, counts, transfers, consumption | Returns, transit loss, unit conversion, lot/expiry, low-stock automation | P1 |
| Procurement | Supplier, multi-line PO, partial receipt, AP, maker-checker | Supplier invoice matching, goods return, multi-level approval | P1 |
| Machines/maintenance | Availability, work orders, cost | Downtime and utilization analytics, depreciation, spare parts | P2 |
| HR/payroll | Directory, shifts, attendance, manual payroll | Employee edit/status, payslips, operator productivity, statutory payroll | P1 |
| Costing | Material ledger plus manual overhead, cost per kg | Per-order allocation and per-service margin, labor integration | P1 |
| Accounting | 16 accounts, source projection, manual journal, trial balance/summary | Immutable journal, opening balances, period close, formal BS/cashflow, GL details and reconciliation | P0 |
| Treasury | Shift cash, supplier payments, receivables | Bank accounts, statement reconciliation, petty cash, aging | P0 |
| Enterprise | Region/outlet, hub manifest, royalty snapshot | Hub batches, contract history, royalty invoice/journal | P1 |
| Security/admin | Auth, roles, feature flags, outlet scope, audit | Field-level redaction, reset/MFA, backup restore drills, adversarial review, HTTPS/production deployment | P0 |
| Integration | Outbox/ack, manual notification draft | Signed webhook transport/retry, WhatsApp API, payment gateway, hardware | P1 |
| Customer portal | Scoped tracking token, invited booking, manual review and link | Account login, self-service registration, online payment, staff scheduling, internet-ready security | P1 |
| UX/QA | Basic responsive CSS, mocked DOM and API tests | Actual desktop/mobile browser, accessibility, grouped navigation, motion, complete task-level UAT | P0 |

P0 blocks real-data pilot; P1 feature depth; P2 enhancement. Feature flags do not justify a missing workflow being marked complete. Prioritize visual validation, POS receipt/editor, financial ledger/period control, role-specific end-to-end workflows, and reconciliation before release. All planned capabilities remain in backlog; do not remove from product scope.
