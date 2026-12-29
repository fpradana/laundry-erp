# Finance API
All paths under `/api/finance/`. All writes are POST JSON with session, CSRF and idempotency key. Viewer/editor is enforced per feature and outlet. The server resolves referenced entity scope before mutation. Feature dependencies are checked before writes and when changing flags.

| GET | POST | Feature |
|---|---|---|
| employees | employee (outlet, name, position, salary) | employees; nonzero salary also requires payroll editor |
| shifts | shift (employee, start, end), shift-status (id, status, optional ISO at) | attendance |
| productivity | — | attendance |
| payroll | payroll-create (employee, period YYYY-MM UTC, bonus, commission, overtimeRate, deduction), payroll-status (id, status, method when paid) | payroll |
| costing | cost (batch, utility, labor, overhead) | costing |
| journals | journal (outlet, description, debit, credit, amount) | accounting |
| reports | — | accounting |
| receivables | — | accounting |
| payables | supplier-pay (po, amount, method) | payables |
| treasury | cash-open (outlet, opening), cash-close (id, actual, reason) | treasury |

Amounts are integer rupiah. Methods: Tunai, Transfer, QRIS (manual). Shift lifecycle scheduled → working → done or scheduled → cancelled. Payroll draft → approved → paid or draft → cancelled. Snapshot of shifts must remain identical when approving; approved/paid period locks shift edits. Costing uses recorded consumption from a finished batch and cannot be finalized twice. A zero recorded material cost is not proof of zero actual consumption. Cash shift reconciliation counts projected cash movements, not all noncash receipts. Manual journals allow only cash/bank/qris/capital/operating. Reporting is cumulative from source data and not suitable for statutory statements. See changelog for caveats.
