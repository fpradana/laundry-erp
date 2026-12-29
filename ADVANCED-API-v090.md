# Advanced workflow API v0.90
All endpoints are local authenticated API endpoints. POST requires JSON, CSRF and idempotency key. Tenant and outlet checks are performed before mutation. Each write runs inside the same transaction as audit and idempotency storage. POST results return references only, not financial payloads.

| Endpoint /api/advanced/... | Request | Permission |
|---|---|---|
| POST reprice | order, version, items [{service, qty}], reason | orders editor, payments editor, services read |
| GET exceptions | none | garment_exceptions read, tags read |
| POST exception-open | tag, kind (damage/missing/stain/other), description | garment_exceptions editor, tags editor |
| POST exception-resolve | id, resolution | same |
| GET customers/:id/history | none | customers read, orders read; amounts require payments read |
| GET bank-snapshots | none | bank_reconciliation read, treasury read, accounting read |
| POST bank-snapshot | outlet, account (bank/qris), day (YYYY-MM-DD), statement (signed integer IDR), note | bank_reconciliation editor, treasury/accounting read |
| POST user-scope | id, role (non-owner built-in), outlets (unique IDs) | Owner only |

Reprice does not mutate customer, outlet, due, tier snapshot or payment history. Price comes from current service master; reason required. UI estimate is not authoritative. Promotional/taxed/credit orders and orders with payment history (including fully refunded) are blocked. Tag or linked booking also blocks repricing. A button may still appear when the server has information not exposed in the order list; validation is authoritative.

Exception register is separate from old tag issue status. One active case per tag, opening sets issue and resolving resets recorded; packing must be performed again. Open cases block packing through the old tag endpoint and handover through existing packed checks, including delivery. A resolved record is not a financial settlement; there is no automatic compensation, refund, loss write-off or post-final case. Case notes should not contain sensitive customer or financial data.

Bank snapshot is an end-of-day WIB historical projection (yesterday or earlier), not a bank statement import. Sum of all scoped bank/QRIS postings through end date; assumes projected ledger captures opening balances, otherwise incomplete. `exception_count` counts currently known source exceptions for the outlet, not restricted by date. Unique outlet/account/day, no edits/corrections; a nonzero discrepancy requires a note. Does not post any adjustment. Does not guarantee that a bank account is reconciled or that a period is closed. No external bank API.

User scope change applies existing role matrix and new outlets; all current sessions revoked. Non-owner role and outlet set are mandatory; no new custom roles. Owner cannot be changed with this endpoint. Role changes can affect open workflows; review assignments and approval queue before reassignment.

Enable garment_exceptions and bank_reconciliation from Administrasi > Feature management if required. They are off initially; dependencies tags and treasury/accounting must be enabled. Grant non-owner permissions explicitly. Open garment cases prevent disabling the module. Historic records are retained.
