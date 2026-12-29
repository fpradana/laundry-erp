# v0.60 — Workforce and financial backend (development checkpoint)

| Iteration | Implemented |
|---|---|
| 0.56 | Employee directory, shift scheduling, overlap checks, attendance |
| 0.57 | Payroll snapshots, overtime, manual commission/bonus/deductions, approve/pay/cancel, attendance summary |
| 0.58 | Completed batch costing, inventory consumption cost, manual utility/labor/overhead, cost/kg |
| 0.59 | 16-account double-entry source projection, restricted manual journals, trial balance |
| 0.60 | Supplier payable settlement, completed-order receivables, cash shift reconciliation, cumulative financial reports |

Seven new SQLite tables and seven feature permissions; ten authenticated frontend routes. Static demo unchanged. New non-owner permissions default to none. Source projection is not an immutable GL. Receipts create AP; payments reduce AP. Deposit topups/withdrawals are external cash movements; deposit redemption is not. Sales recognized on handover event, not invoice issuance. Payroll is net cash basis; no statutory payroll engine. Costing estimates do not post again. Manual positive stock adjustments provisionally credited to capital; review accounting classification. Transfers balance on consolidation only; inter-outlet transit needs further reconciliation. No validated opening balances, period close, bank statement matching, profit allocation per service, or formal cash flow report. UTC payroll months; shift clock records manually controlled by authorized editor. No maker-checker yet. Employee editing/deactivation, payslip, operator output metrics and salary revision workflow remain open. Local development, synthetic data only.

QA: 297 legacy cases + 31 core HTTP + 20 commercial HTTP + 17 resource HTTP + 11 finance HTTP + 4 master migration + 3 schema upgrades = 383 passing cases/scenarios. Resource dependency test updated to assert costing blocks consumption disable before disabling costing. Browser navigation blocked by administrator; Windows installation not tested. See QA-v060.txt and QA-browser-v060.txt.
