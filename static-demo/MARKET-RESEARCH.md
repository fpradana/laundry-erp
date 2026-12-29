# Market and product discovery — 14 December 2026

Desk research only; not a product trial, customer interview or market-share study. Prices are public listing snapshots; confirm with vendor before quoting. Competitive opportunity is a hypothesis.

| Vendor | Public price reference | Benchmark | Source |
|---|---|---|---|
| Indry | from Rp35k/outlet/month | Retail mobile POS, QRIS, WA, reporting | https://indry.id/ |
| Laundreein | Rp50k/100k/150k monthly per outlet | Production, payroll, pickup, inventory, corporate invoices | https://laundreein.com/ |
| Smartlink | activation/usage model; current exact rate not verified | Access levels, invoice consolidation, QRIS, payroll, stock, multi-outlet, IoT | https://www.smartlink.id/fitur |
| Laundrify OS | Rp300k/outlet/month multi-outlet listing, direct page unavailable | Accounting, chemical inventory, IoT | https://aplikasi.laundry.co.id/pembayaran/ |
| Saku Laundry | not verified | Multi-location, customer tracking and pickup | https://play.google.com/store/apps/details?id=mobile.saku.laundry |
| CuciQu | not verified | Retail POS, HRIS, stock, reporting | https://play.google.com/store/apps/details?id=com.cuciqu.laundry |
| ECOS | subscription, exact price not checked | Queue and commercial/franchise use cases | https://ecoslaundry.com/ |
| CleanCloud | tiered subscription | Garment-level tags, central plant, delivery | https://cleancloudapp.com/features |
| Cents | tiered subscription | Machine operations, delivery dispatch, customer retention | https://www.trycents.com/pricing |

Indry reports 2,900+ registered owners and 150,000+ orders in October 2026; vendor-reported, not independently audited. Not an estimate of total addressable market.

## Target and positioning
Provisional target: Indonesian retail laundry with 1–5 outlets, owner and cashiers/operators. Emphasize order traceability, cash controls, production visibility, and actual unit economics rather than price competition. Consider paid customization and implementation for an anchor client while maintaining a reusable core, subject to contract and IP terms. Do not quote a bespoke ERP before discovery. Commodity POS subscription pricing is not a custom development pricing benchmark.

## Initial product requirements
P0: multi-line mixed kg/item orders, price snapshots, unique order number, due date, order stages, deposit/settlement, receipt, customer records, branch filters, stock in/out, cash expense, dashboard and exports. v0.3 local demo implements these in provisional form.
P1: exception flow, void/refund approvals, shift cash reconciliation, tracking QR and tags, operator assignments, machine capacity, recipe-based stock consumption, costing, audit logs, permissions. Production backend must be transactional and enforce auth server-side.
P2: multi-outlet transfer, B2B invoices and receivable aging, loyalty, scheduling, pickup/delivery, approved credit handover, WhatsApp and payment gateway via official integrations. IoT optional based on hardware and client demand.

## Client discovery questions
1. Laundry type: kiloan, per item, dry clean, self-service, commercial linen? Number of outlets and orders per day?
2. Current order entry, packing, tagging, claims, rewash, loss or damage workflows? How are items separated?
3. Payment methods, deposits, postpaid corporate accounts, refunds, discounts, and approval limits?
4. Existing tools and records to migrate? Printers, scales, barcode scanners, devices, and connection reliability?
5. Roles, shift and payroll, accounting needs, expense categories, production cost data, delivery, WhatsApp?
6. Owner's top three pain points, launch deadline, budget, data access and support expectations?

## Proposed production architecture (not implemented)
Independent repository. Web/PWA with authenticated API and relational database (PostgreSQL proposed). Tenant isolation via tenant-scoped identifiers, database constraints and authorization. Core entities: tenants, outlets, memberships, roles, customers, service catalog, order, order_item, status_event, payment, cash_shift, cash_event, inventory_item, stock_movement, expense, audit_event. Store integer IDR; quantities decimals; service rate snapshot per order. Use immutable financial records and compensating entries for void/refund, transactional state transitions, idempotent payment callbacks, per-outlet access rules. Never rely on localStorage for production data. Public demo must use synthetic data.
