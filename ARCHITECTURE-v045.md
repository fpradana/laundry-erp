# Architecture & API contract v0.45

## Relational model
- Tenant owns outlets, users, role-feature permissions, feature flags, customers, services, orders, audit and outbox records.
- User-outlet join limits non-Owner access. Customers belong to an outlet; orders use composite tenant/outlet/customer FK. Service catalog scoped to tenant.
- Orders have line price/name snapshots and immutable-by-API payment rows. Order version is incremented on payment/transition. Price calculated from service catalog, never trusted from submitted price.
- Session token is random; only SHA-256 token hash stored, password salted scrypt. HttpOnly SameSite Strict cookie; CSRF token for authenticated mutations. Loopback only. In-memory login attempt limiter is not distributed. Secure cookie option requires appropriate HTTPS setup, not supplied.
- All write commands use `BEGIN IMMEDIATE`, audit log, idempotency record. Request idempotency bound to tenant + actor + key, conflicts rejected. Role and outlet verified before replay. Audit triggers block update/delete. Outbox entries are written atomically on order creation/status changes; no delivery worker.

## HTTP endpoints
JSON requests. Authenticated mutations require X-CSRF-Token, most commands also require Idempotency-Key (8–100 alphanumeric/underscore/hyphen). Cookie session. Status 400 validation, 401 authentication, 403 permission, 404 not found, 409 stale or idempotency conflict, 413 body limit, 415 content type, 429 login limit. POST commands return 200.

| Method | Path | Request / rule |
|---|---|---|
| GET | /api/health | Public health |
| POST | /api/login | username, password |
| POST | /api/logout | {} + CSRF |
| GET | /api/me | session identity, tenant, roles, feature flags and outlets |
| GET/POST | /api/customers | outlet, name, phone; customers permissions |
| GET/POST | /api/services | name, unit (kg/pcs), price integer IDR; services permissions |
| GET/POST | /api/orders | outlet, customer, due ISO, items [{service,qty}]; orders permission |
| POST | /api/orders/:id/pay | version, amount, method; payments editor |
| POST | /api/orders/:id/advance | version; production editor; QC cannot be bypassed |
| POST | /api/orders/:id/qc | version, checks (4 bool), note on failure; production editor |
| GET | /api/admin | Owner: user list and role matrix |
| POST | /api/admin/outlets | name |
| POST | /api/admin/users | username, password, name, role, outlets[] |
| POST | /api/admin/user-status | id, active boolean |
| POST | /api/admin/permissions | role, feature, access (none/viewer/editor); Owner and audit/outbox locked |
| POST | /api/admin/features | feature, enabled boolean; core locked |
| GET | /api/audit | Owner and enabled, latest 200 |
| GET | /api/outbox | Owner and enabled, latest 200 |

## Migration stages still required
1. Add normalized tables/commands for edits, cancellation, refunds, loyalty, deposits, credit and B2B; money invariants and history reconciliation.
2. Port operational production/asset/inventory workflows with source-based domain tests and server scope. Port delivery and hub manifests, QC/labels, approval.
3. Build immutable accounting journal, period closing, expense/receivables/payables, payroll/treasury. Verify opening balances before historical import.
4. Migrate rest of 42-screen design to authenticated client; visual, accessibility, browser, concurrency, role/feature matrix, security and restore tests.
5. Evaluate PostgreSQL for concurrent use, deploy securely, actual integration delivery, operational monitoring and independent security review.
