# v0.50 — Commercial backend checkpoint
Baseline: v0.45. Static demo is byte-for-byte unchanged (diff -qr passed).

| Iteration | Implemented |
|---|---|
| 0.46 | Server pricing for manual discounts/tax; order notes/priority; cancellation and refund by original payment method, version checks. |
| 0.47 | CRM profile workspace: email, address, notes, tier, credit terms, scoped read and edit. |
| 0.48 | Voucher validity, quota, per-customer usage, cancellation restoration; loyalty ledger with earn/redeem/reversal. |
| 0.49 | Customer deposit ledger, topup/withdraw/redeem/refund; deposit payments separated from external tender. |
| 0.50 | Credit limit, handover of authorized credit orders, consolidated invoices, partial settlement allocation, commercial UI and upgrade QA. |

New tables: order_commercial, customer_profiles, vouchers, voucher_uses, wallet_entries, points_entries, refunds, invoices, invoice_orders. Additive upgrade on open; preserves old rows and existing permissions. New features default enabled for Owner; non-owner permissions default none and are configurable. Core modules remain locked. Wallet/loyalty/corporate disabling has active balance safeguards, not a comprehensive dependency engine yet.

Pricing: server snapshots catalog price, permits only one promotion type (manual discount, voucher, points), manual tax on net subtotal, positive total. Points: Silver/Gold/Platinum earn 1/2/3 points per Rp10,000 of pre-tax net revenue after completion and settlement; redemption multiples of ten, Rp100 per point. No points expiry. Cancellation before production with zero net payment restores voucher and redemption. External refund must use an original tender method and cannot exceed its net balance. Refund after handover is not supported. Deposit is internal tender, not new external cash; accounting integration remains pending. All money actions record only; no actual payment processing.

Corporate: credit exposure is across the customer's orders, including pending and handed-over orders; customer identity is outlet-bound in this schema (not global cross-outlet CRM). Invoices group delivered unpaid credit orders for one customer, with a snapshot due date and initial allocation; payment allocated to source order balances. No invoice schedule, credit note, tax compliance or AR/GL posting. Non-credit orders still require full payment before handover. Credit limit is configured in customer profile, not a separate signed contract workflow.

UI: three new routes (CRM profile, voucher, invoice); order dialog includes optional commercial fields, refund, cancellation and deposit actions. Added responsive layout and focus styling. Subtotal preview excludes promotions/tax; authoritative total returned after saving. Not full parity with static demo. Edit existing order, detailed wallet/points ledger UI, live quote, voucher usage dashboard, formal invoice printing and historical migration remain backlog. No visual QA pass.

QA: 31 existing HTTP, 20 new HTTP, 4 master migration, 1 additive schema upgrade, 297 legacy domain/mock DOM cases = 353. Run npm test. Browser attempt using installed /usr/bin/chromium failed at local navigation ERR_BLOCKED_BY_ADMINISTRATOR. JS syntax check passed. No Windows installation, load or penetration tests. Internal checkpoint only; synthetic data.
