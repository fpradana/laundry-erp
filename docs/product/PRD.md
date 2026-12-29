# Fresh & Fabric — v1.0 release scope
Status: proposed, synthetic-only. This is a development scope freeze, not founder sign-off or production approval.

## Product and customer
A local-first operational ERP for Indonesian multi-outlet laundry businesses. Primary outcome: a cashier can receive and price an order; an operator can process and inspect garments; the authorized team can settle and hand over; the owner can reconcile and track activity. Manual IDR payments only. Existing Node + SQLite stack; no SaaS rewrite, gateway or public demo in this release work.

## Roles and core acceptance
| ID | Workflow | Required evidence |
| --- | --- | --- |
| P01 | Owner sets up tenant/outlets, service and staff | Authentication, feature and permissions; no cross-tenant reads/writes or cross-outlet actions |
| P02 | Cashier finds/adds customer, receives order with correct service snapshot, quantity, due date, receipt | Server price/quantity validation, one durable order on replay, stale version rejected |
| P03 | Operator advances Diterima → Cuci → Kering → Setrika → QC | No bypass of QC; unauthorized payment denied; no financial fields for restricted role |
| P04 | QC fails and rewash; QC passes with 4 checks | Failed QC requires reason and returns to Cuci; no duplicate stage side effects |
| P05 | Cashier records partial/final payment or authorized refund | Integer IDR, no overpay, no duplicate payment, stale/replay/cross-scope denied; audit and source reconciliation |
| P06 | Authorized operator hands over paid order | Unpaid handover blocked, final state immutable, single completion event |
| P07 | Owner inspects order status, outlet and finance | Correct totals from synthetic orders, stable report and role visibility |
| P08 | Local setup and recovery | Verified backup copy and restore, upgrade on separate copy, Windows and device testing pending |
| P09 | Responsive workflow | Actual browser task-level desktop/mobile, keyboard navigation, error/empty states; no horizontal page overflow |
| P10 | Release evidence | Source fingerprint, exact version, automated regression, human acceptance and disposition of failures |

## Feature classification
Authoritative registry: tools/acceptance-scope.json (48 keys). Core POS, core production and admin audit/outbox required. Existing commercial, inventory, delivery, workforce, finance and enterprise modules remain conditional; their use is subject to approved configuration and independent acceptance. Existing integrations, portal, booking and notifications are excluded from proposed pilot. No newly invented pricing, tax, accounting, refund, customer-data or approval policy. Do not remove implemented capabilities simply because they are conditional.

## Acceptance
Development complete means core flows pass synthetic checks and blockers are documented. Release additionally requires all seven acceptance checks in ACCEPTANCE-v200.json or later versioned evidence (scope, browser visual, Windows ops, security, finance, representative workload, synthetic customer UAT). Current gate BLOCKED, releaseApproved:false, realDataAllowed:false. Do not conflate portfolio evidence with actual user adoption.
