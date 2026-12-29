# v0.85 — Security & data resilience

Baseline v0.80. All changes in separate directory, unchanged 56-table schema and static demo.

- v0.81: API order serialization removes `total`, `paid`, item `price`, and commercial financial metadata when payment read permission is absent. Applies to list, mutation and replay; business rules continue to use internal full order. Tracking code issuance and corporate invoice creation require payment read permission. UI aligned with this new permission requirement. This is order-level response hardening, not a complete field-level audit of all modules.
- v0.82: authenticated self-service password change (current password, CSRF, 12–128 chars, 5 attempts/min/account); owner can reset non-owner credentials in the same tenant. All sessions for target revoked; audit contains references only. Malformed stored hash rejected. Login clears cached order/customer/service lists. No email reset, MFA or password history.
- v0.83: offline operator recovery CLI with consistent SQLite VACUUM INTO snapshot, structural/foreign key verification, non-overwrite destination, and isolated restore with staff sessions/customer grants revoked.
- v0.84: read-only data consistency CLI with nine business checks. Reports counts and up to 20 affected references per rule, never automatically repairs.
- v0.85: regression, security tests, recovery tests, consistency tests, browser smoke extended for password flow, documentation. HTTP header/body request timeout options added; not a complete DoS defense.

## Known limitations
- Browser smoke attempted; blocked by environment administrator. No visual, accessibility, mobile or Windows certification.
- Field permissions of remaining endpoints, cross-module inference, concurrency/load, account recovery, TLS, production operational hardening, and independent security assessment still need work.
- Backups contain all tenants, password hashes and business data. Restrict access and encrypt at rest outside this tool. Restore only to a new database, verify before switching. Older data may resurrect deleted/changed records and old password hashes. Idempotency records preserved. No automated scheduler, retention policy or cloud backup.
- Data audit is a targeted set of checks, not an accounting certification. Source-projection accounting, period closing and remaining functional gaps are unchanged.
