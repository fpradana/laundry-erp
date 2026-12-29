# Customer portal API v0.70
Local only, synthetic data. `/portal` is a separate public-facing screen, not an internet deployment. Staff routes require authenticated session and CSRF for writes. Standard writes use idempotency; issuance is intentionally non-idempotent so the raw secret is never persisted in response cache. Repeated issuance creates another grant; revoke unused grants. 256-bit random hexadecimal bearer code, SHA-256 at rest, 1–30 days, revocable; code is provided in JSON POST body, not URL. No PII in tracking response. Public IP rate limiter in memory (60 requests/minute); not distributed or sufficient for public production.

| Method/path | Input/behavior |
|---|---|
| GET /api/staff-portal/grants | Metadata, no raw code/hash; portal viewer |
| POST /api/staff-portal/issue | kind tracking/booking, customer, outlet, order for tracking, days optional; portal editor and source permission |
| POST /api/staff-portal/revoke | id; portal editor |
| POST /api/public/portal/view | code; tracking returns stage, due, total, net paid, service quantities; booking returns tenant catalog and requests made using this grant |
| POST /api/public/portal/book | code,key,service,qty,kind dropoff/pickup,requested ISO date within 30 days,address for pickup,note; pending only, idempotency by grant/key, max 10 active requests per grant |
| GET /api/staff-portal/bookings | booking viewer, scoped |
| POST /api/staff-portal/decision | id,status accepted/rejected,note visible to customer; rejection requires reason |
| POST /api/staff-portal/convert | id,order; accepted booking only; existing received POS order must match outlet/customer/service; staff verifies quantity manually; no automatic order creation or payment |
| GET /api/staff-portal/notifications | notifications viewer, scoped |
| POST /api/staff-portal/prepare | order; draft status message, no transport |
| POST /api/staff-portal/dismiss | id; archive draft |
| GET /api/commercial/customers/:id/wallet | customers + wallet viewer, scoped; current balance + latest 200 entries |
| GET /api/commercial/customers/:id/points | customers + loyalty viewer, scoped; current balance + latest 200 entries |

New features enabled for owner; non-owner defaults none. Booking depends on portal. Booking disable blocked with active requests. Disabling portal/booking revokes relevant codes permanently; historical records preserved. Staff must verify customer identity before sharing a code; anyone holding it has the corresponding access. No account login or recovery, no automated SMS/WhatsApp/email, no live online booking payment, no external deployment.
