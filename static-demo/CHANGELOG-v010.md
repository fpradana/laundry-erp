# v0.7–v0.10 (combined checkpoint)

This checkpoint continues v0.6, retaining all 25 routes. Local static simulation, not production-ready.

- v0.7: Operational dashboard status strip, typography, accessible focus, refined table layout, responsive POS CSS.
- v0.8: Service tiles with search, mixed-item cart, live subtotal, manual fixed-amount discount, optional percentage tax, initial payment and pay-in-full button. Priority field (not automatic SLA pricing).
- v0.9: Edit received orders preserving customer/outlet/payment history and price snapshots; refund before final status; cancel received orders only after net payment is zero. Audit entries for these actions, payments and production transitions. Net cash and outstanding balance calculations adjusted; per-service report is gross subtotal before discount/tax.
- v0.10: Order status/payment/search filters, sort and pagination, filtered export. Granular POS flags for discount, tax, priority and refund independently of module presets. Disabling a flag does not erase historical values. Existing orders keep price snapshots; discount and tax controls become read-only when disabled.

## QA
- `node test-domain.js` — 32/32 assertions groups passed.
- `node test-modules.js` — 41/41 checks passed with mocked DOM (all 25 routes, module regression, new filters and flags). Does not test real click events or visual rendering.
- `python qa-browser-v010.py` — browser navigation blocked by environment administrator policy; no E2E or screenshots. Script supplied for local execution in compatible Chromium environment; adapt executable path locally if needed.
- JavaScript syntax checked by Node.

## Limitations
No backend, real accounting ledger, real payment/refund transfers, tax compliance validation, multi-device sync, RBAC enforcement, or server-side feature flags. Refund/cancellation restrictions are intentional interim operational policy; refund on completed orders and cancellation after production will require approval and adjustment workflow. Browser visual review pending; no claimed design freeze. Data migration reads v0.6 or v0.3 localStorage if accessible on the same browser origin; opening files in a different path/browser may not share localStorage. Keep old backups; no automatic import is implemented. Demo data only.
