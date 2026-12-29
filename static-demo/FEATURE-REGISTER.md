# Feature register — scope expansion

Status: working demo = locally implemented with synthetic data; register = basic form/records/status, no integrated posting; planned = not implemented.

| Area | Current scope | Next feature depth |
|---|---|---|
| POS / orders | Working demo: mixed kg/unit, partial payment, due date, print, WA text | Discount, tax, rounding, bundles, deposits, refund, void with approval, barcode, split/merge, weigh capture |
| Production | Working demo: seven-step kanban | Batch assignment, machine loads, capacity, shift SLA, priority, exception handling |
| QC | Register: issue tied to order, state progression | Checklist, attachment, rewash loop, item loss, compensation, handover gate |
| Delivery | Register: order, schedule, address, courier, fee | Route planning, dispatch, tracking, proof, automatic delivery charge |
| CRM | Working demo: customer directory and transaction totals | Segmentation, notes, customer portal, consent and messaging |
| Loyalty | Register: tier and points | Point ledger, earn/redeem, expiry, wallet and deposits |
| Marketing | Register: campaigns/voucher code | Eligibility, redemption, limits, POS integration, referral |
| B2B | Register: contract, credit limit, term | Contract pricing, periodic billing, invoice, collection and credit controls |
| Inventory | Working demo: stock and movement, minimum level | Units/conversion, batch/expiry, transfer, opname, valuation and reorder |
| Procurement | Register: supplier and PO progress | Approval, receiving, GRN, stock posting, supplier invoice, AP reconciliation |
| Assets | Register: machine, capacity, status | Utilization, run logs, downtime, depreciation |
| Maintenance | Register: task, date, estimated cost | Recurrence, spare parts, service history, scheduling conflict |
| HR | Register: employee and shifts | Clock-in, attendance, exception, overtime, access, multi-outlet assignments |
| Payroll | Register: gross/addition/deduction | Tax, BPJS, commission engine, payroll period approval, payslips, journal |
| Finance | Working demo: cash receipts, expenses, receivables | GL, COA, double entry, AR/AP, reconciliation, period close, P&L/BS/cash flow |
| Cash shift | Register: expected/count/variance | POS-derived cash, till movements, cashier opening/closing and discrepancy approval |
| Costing | Register: costs and kg, cost/kg calculated | Recipe/BOM, utilities allocation, labor allocation, batch costing, contribution margin |
| Reports | Working demo: outlet/service aggregates | Date ranges, comparisons, cohorts, profitability, exports, role dashboards |
| Multi-outlet | Working demo: outlet list and filters | Central plant, transfers, territory, franchise royalty, consolidation |
| Admin | Working demo: flags, dependency, local audit, JSON export | RBAC, tenant policies, approval, backup restore, retention, server enforcement |
| Integrations | Planned | WA API, QRIS/payment, hardware, webhooks, API, customer portal, offline sync |

Release gates: feature-specific positive/negative workflow tests, cross-module accounting reconciliation, security/tenant isolation, browser and mobile visual QA, actual pilot UAT. Do not equate route count with feature completeness.

## v0.15 implementation delta
| Capability | Status |
|---|---|
| Kanban/list, SLA and outlet operator assignment | Functional local prototype |
| Machine batch capacity, reservation, lifecycle | Functional local prototype; machine compatibility and recovery pending |
| Individual Code 39 label, code lookup, condition/packing | Functional local prototype; physical scanner/print verification and QR pending |
| QC pass/fail checklist and rewash | Functional local prototype; photo evidence/compensation pending |
| Pickup & delivery task lifecycle / manual proof | Functional local prototype; GPS, scheduling optimization, invoice integration pending |
| Operations-aware feature toggles | Functional local prototype; server enforcement pending |

## v0.20 resource scope update
Implemented locally: SKU/outlet positions, valued stock ledger, two-stage full-quantity transfers, snapshot stock count, multi-line PO with partial receipts, batch consumption actuals, machine work orders and availability locks. All three new pages (Transfer stok, Stock opname, Pemakaian bahan) have feature switches and dependencies. Legacy PO/maintenance registers are retained read-only. Remaining: lot/expiry, reorder automation, reservations, goods returns, transit exceptions, supplier invoices/AP, stock GL integration, maintenance GL integration, comprehensive batch costing, concurrent and role-based approval, browser and physical-device QA.

## v0.21–v0.25 commercial update
| Feature | Status |
|---|---|
| Customer workspace / editable contact details / segmentation | Local implemented |
| Member tier snapshots, earned/redeemed points | Local implemented |
| POS voucher quota, expiry, outlet, minimum, single-use | Local implemented |
| Deposit ledger, payment, restore, withdrawal | Local implemented |
| Cash report excludes deposit double counting | Local implemented |
| Credit contracts and credit limit | Local implemented |
| Credit fulfillment and invoice consolidation/payment allocation | Local implemented |
| Automatic periodic invoice scheduler, contract price lists, credit notes | Backlog |
| Point expiry, referral, configurable tier rules, marketing automation | Backlog |
| Deposit liability GL, cross-outlet clearing, financial audit | Backlog |
| Browser interaction and visual sign-off | Blocked |

## v0.26–v0.30 workforce update
| Feature | Status |
|---|---|
| Employee directory and active assignment guard | Implemented local |
| Shift scheduling, overlap guard, manual attendance, overtime minutes | Implemented local |
| Monthly payroll snapshots, manual commission/deductions/overtime, approval and manual payment | Implemented local |
| Single cash expense per paid payroll, printable slip | Implemented local; browser print pending |
| Latest-assignment productivity and completed kg | Implemented local |
| Costing by completed batch with inventory valuation and weight allocation | Implemented local |
| Order contribution with coverage indicator | Partial; not full profitability |
| Shift/payroll/costing feature dependency and open document locks | Implemented local |
| Leave, statutory payroll, tax/BPJS, bank payments, time tracking, service-level profitability, GL | Backlog |

## v0.31–v0.35 accounting scope
| Feature | Status | Remaining |
|---|---|---|
| Chart of accounts | Fixed 21 accounts, control restrictions | Custom accounts, opening balance migration |
| Double-entry | Source-derived balanced entries, manual journal | Immutable posting, reversal, closing, approval |
| AR | Completed service balances and advances | Aging, credit notes |
| AP | Receipt-based AP, partial settlement | Invoice matching, aging, returns |
| Treasury | Unified cash/settlement register | Real gateway and bank sync |
| Cash shift | Open/close snapshot, variance note | Adjustment approval, cashier RBAC |
| Bank recon | Manual balance snapshot | Import and match statement lines, bank accounts |
| Financial statements | Consolidated balance sheet, profit/loss, trial balance, GL and cash movements | Formal cash-flow statement, tax, depreciation, accruals, period closing |
| Source exceptions | Legacy dates, missing methods, unknown/mismatched inventory | Migration correction workflow |
| Visual QA | Blocked | Real browser validation |

## v0.36–0.40 enterprise additions
| Capability | Current scope | Remaining work |
|---|---|---|
| Network | region, address, retail/hub, partner linkage | outlet lifecycle, tenant partition |
| Franchise | partner and royalty estimation | historical contractual rates, invoice, journal |
| Central production | manifest & handoff, order lock, return to QC | hub machine/material planning, exception/loss handling |
| Access preview | demo users, role permissions & outlet scope, scoped dashboard | backend identity, session, API enforcement, legacy per-action access |
| Approval | PO & payroll optional maker-checker and source snapshot | threshold rules, multi-step routing, delegation, immutable history |
| Role dashboard | scoped active orders, cash aggregates, approval queue | role-specific operational write workflows, full browser QA |
