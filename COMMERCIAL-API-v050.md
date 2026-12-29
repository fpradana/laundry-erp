# Commercial API additions
All routes are under /api, require server session, POST requires CSRF and Idempotency-Key. Tenant comes from session. Customer and order reads scope to outlet. Owner can enable/disable optional modules; other roles need explicit permission.

- POST orders: existing fields plus discount (integer Rupiah), taxRate (0–100), voucher (code), points (integer), deposit (integer), credit (boolean), priority, notes. At most one of discount, voucher, points.
- POST orders/:id/refund: version, amount, method (original payment method; Deposit supported), reason. Requires refund and payments editor; wallet editor for Deposit.
- POST orders/:id/deposit: version, amount. Requires wallet and payments editor.
- POST orders/:id/cancel: version, reason. Requires orders editor, Diterima stage, zero net payment.
- GET commercial/customers: customer profile and permitted commercial summary fields.
- POST commercial/profile: customer, optional email/address/notes, tier, creditLimit, terms. Customers editor, plus loyalty/corporate editor for related fields.
- GET/POST commercial/vouchers: list or create with code, kind (fixed/percent), value, minimum, quota, expires, optional outlet. Global creation requires Owner.
- POST commercial/wallet: customer, kind (topup/withdraw), amount, method. Wallet editor.
- GET/POST commercial/invoices: list or create with customer and array of order IDs. Corporate editor + orders viewer to create; orders must be completed credit orders with outstanding balance, unbilled, same customer.
- POST commercial/invoice-pay: invoice, amount, method. Corporate and payments editor. Payment allocated to source order balances in a transaction.

Currency is integer Rupiah; values are manual business records, not external financial actions. Historical order metadata is null for pre-v0.50 orders. No open balance import from static demo.
