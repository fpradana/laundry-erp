# v0.95 API extension

All paths under `/api/readiness/`, require authenticated tenant session. Writes require CSRF and Idempotency-Key and use existing atomic transaction wrapper. Feature flags and viewer/editor permissions checked at request time; outlet scope enforced. `financial_controls`, `claims`, `segments` are opt-in. `access-audit` is owner-only.

| Method | Path | Input / result | Required access |
|---|---|---|---|
| GET | controls | manual journals with reversal metadata; stored snapshots and changed flag | financial_controls + accounting viewer |
| POST | reverse | id (manual journal), reason | financial_controls + accounting editor |
| POST | snapshot | outlet, day YYYY-MM-DD (completed WIB day), note | financial_controls editor + accounting viewer |
| GET | claims | scoped claim register | claims + orders + customers viewer |
| POST | claim-open | order (completed), kind damage/missing/stain/other, description | claims editor + orders/customers viewer |
| POST | claim-resolve | id, resolution | claims editor + orders/customers viewer |
| GET | segments | scoped customer ID/name/outlet, completed-order stats, segment, optional billed | segments + customers + orders viewer; billed requires payments viewer |
| GET | access-audit | configured flags, permission matrix, module-level access, account scopes/count | Owner |

Snapshots are review artifacts, not a close or audit certification. Exceptions lack historical timestamps and reflect the current outlet's exception set, which can also trigger the changed indicator. Snapshot balances are calculated using source projection before the cutoff; source projection can change. Reversal only applies to manual journals and does not automatically reverse source transactions. Claims record operational resolution only. Segment rules use order creation, not completion date, and fixed thresholds; no sending/export of marketing messages.
