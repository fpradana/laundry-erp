# Laundry ERP v0.25 — Customer & Commercial Management
Baseline v0.20 preserved. Static prototype with additive localStorage migration to laundry-erp-v025. Old storage keys are read only as migration fallbacks.

## Five iterations
- v0.21: customer directory, search/segment, detailed profiles, editable email/address/notes, transaction history and balance.
- v0.22: membership with tier snapshot per order, points earned only after completion and full payment, redemption in multiples of 10, cancellation releases reserved points. No retroactive credit from old manual registers.
- v0.23: POS voucher validation, percentage/fixed discount, min purchase, expiration, outlet restriction, usage quota and one-use-per-customer. No stacking with manual discount or points. Promo/credit orders cannot be edited; cancel and recreate instead.
- v0.24: customer-wide deposit ledger, top-up, withdrawal, payment and refund to deposit. External cash reports include top-ups/withdrawals, exclude internal redemptions/refunds. No real money movement.
- v0.25: credit contract, term, expiry, shared limit, delivery on approved credit, consolidate completed eligible orders for same contract/outlet, partial invoice payment allocated to orders. Prevent double billing and overpayment. Active credit/deposit obligations block disabling related modules or presets.

## Policy choices for prototype (not client-approved)
Silver/Gold/Platinum earn 1/2/3 points per full Rp10,000 of final order total, 10 points redeem Rp1,000. Credit orders excluded from loyalty. Promo and points do not stack. Vouchers use Jakarta calendar date. Contract invoice due date is issuance plus term days. Wallet balance is shared across outlets; no outlet-to-outlet liability GL yet. Credit exposure is remaining balance of approved credit orders. External credit refunds require sufficient available credit; atomic refund-and-cancel exception not implemented. Historic commercial records remain readable; no invented opening balance, active voucher or credit contract migrated.

## Verification
Run `node test-domain.js`, `node test-operations.js`, `node test-resources.js`, `node test-commercial.js`, `node test-modules.js`. Actual outputs in QA-*.txt. 32 + 36 + 30 + 35 + 63 = 196 passed cases, including 32 route renders. Browser access again blocked by administrator; no visual or full browser interaction sign-off. Physical hardware, backend, authentication, multi-user concurrency and actual payment integrations are not implemented. Invoice reversals, credit notes, scheduled invoicing, contract price lists, customer consent, point expiration and full general ledger remain backlog. No tax compliance claim.
