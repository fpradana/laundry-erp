# v0.35 — Accounting & treasury preview
Baseline: v0.30. Five implementation areas, 37 application routes, local prototype. Older ZIP unchanged.

| Version | Changes |
|---|---|
| v0.31 | 21-account fixed chart of accounts, balanced multi-line journal validation, restricted manual two-account journal UI, unique references |
| v0.32 | Derived journal from orders, payments/refunds, deposits, stock movements, receipts and recorded expenses; exception review; journal search and CSV |
| v0.33 | Accounts payable per goods receipt, partial payment, duplicate reference and overpayment checks; completed-service receivables separated from customer advances |
| v0.34 | Unified cash/settlement register, opening and closing cash shift per outlet, actual vs expected snapshots, manual bank balance reconciliation |
| v0.35 | Consolidated balance sheet, income statement preview, trial balance, general ledger, cash/settlement movement; WIB cutoff, statement export |

## Accounting policies and limitations
- Source journal is recomputed read-only, with stable source IDs, not an immutable general ledger or a period-close engine. Manual journals and settlements are stored locally. Financial periods can change as source records change. No reversal workflow for manual entries yet.
- Recognize completed services at handover, separate manually configured tax. Before completion payments are customer advances. Historical completed orders with no completion timestamp use creation date and show warnings. Deposit redemption moves liability to advance; invoice settlement is represented by the underlying order payments, not posted twice.
- PO goods receipts create payable and inventory. Supplier settlements clear AP. No supplier invoice/receipt three-way matching, tax, supplier returns or due-date aging. Existing operational expenses should not be recorded again via manual journal. Unclassified expense methods and unvalued stock are flagged. Known inventory mismatch is flagged. No reliable opening balances without migration/reconciliation. Unvalued costs can overstate profit; financial output is not suitable for statutory reporting.
- Cash/settlement includes bank, physical cash, QRIS clearing, and unclassified account. Cash shift counts new physical cash only; bank reconciliation is a manual balance snapshot per outlet, not statement line matching. Differences do not auto-post. No actual transfer or bank/QRIS API. Payroll posting uses recorded net payment, not accrual or statutory payroll liability. Production cost estimates are not reposted to prevent double counting. Maintenance costs require explicit expense entry. No depreciation, WIP, automatic closing, formal cash-flow classification, AP aging, or account-level access control.
- Statements consolidated across all outlets, not balanced outlet-by-outlet; separate intercompany clearing not implemented. Other operational financial views use selected outlet. Manual account UI intentionally limited to non-control accounts. No real authentication, audit-grade immutability or backend; use synthetic data only.
- Optional modules depend on finance/accounting; AP and cash shift block disabling when open obligations/sessions exist. Historical data retained.

## QA
32 core + 36 operations + 30 resources + 35 commercial + 33 workforce + 26 accounting + 78 mock DOM = 270 passing cases. Browser QA attempt failed with Chromium ERR_BLOCKED_BY_ADMINISTRATOR (see QA-browser.txt). No verified visual screenshot or browser interaction result. `qa-browser-v035.py` provided for local execution.
