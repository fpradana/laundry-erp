# Enterprise API v0.65

Authenticated `/api/enterprise/` routes. POST requires existing session, CSRF header, and Idempotency-Key. Tenant and outlet checks performed server-side, writes run in BEGIN IMMEDIATE with audit. See server/enterprise.cjs for validation details. Inputs use existing outlet/record IDs; monetary amounts are integer rupiah.

| GET | Permission | Output |
|---|---|---|
| network | network | Scoped outlet profiles and regions |
| franchises | franchise + Owner | Partners and royalty snapshots |
| manifests | hub | Manifests where actor has source or hub scope |
| approval | approvals + document permission for requests | Policies and scoped requests |
| events | integration + Owner | Latest 200 events and ack count |
| dashboard | enterprise_dashboard | Outlet summary; metrics conditional on source permission |

| POST | Body | Rules |
|---|---|---|
| region | name | Owner |
| outlet-profile | outlet, kind, region?, partner?, address | Owner, retail/hub, no active manifests |
| partner | name, rate_bps | Owner, rate 0–10000 basis points |
| royalty | outlet, period | Owner, YYYY-MM closed UTC month, current partner/rate snapshot |
| manifest | outlet, hub, orders[] | Both outlet scopes, production editor, unique received orders |
| manifest-status | id, status | Origin or hub scope depending on transition; production editor |
| policy | kind, enabled, threshold | Owner; purchase/payroll; no pending request |
| request | kind, target | Approval editor and source editor; threshold and snapshot check |
| decision | id, status, note? | Different submitter/checker; approved or rejected; reason for rejection |
| ack | event, consumer | Owner; unique consumer receipt per event |

Manifest transitions: draft → sent → received → processed → returning → done; draft → cancelled. Origin actor sends/cancels/accepts return; hub actor receives/processes/returns. Orders locked from ordinary progression/cancellation, new batch, and delivery while manifest active. Return updates order to QC. No physical custody verification, per-item hub tracking or machine integration yet.

Approval requests snapshot source documents; approval invokes existing domain validation. Reject and re-submit if stale. Policy is optional and threshold inclusive. Direct source approval is blocked for covered documents. No separation between maker and original document creator beyond authenticated submission, no role-specific approval levels.

Royalty snapshots are indicative, not billing. Affiliation and tariff at snapshot time are used (not historical effective-dated contracts). No adjustment invoice or journal. Integration events are local only. Do not expose the local server to internet.
