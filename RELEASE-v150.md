# RC50 — Internal evaluation, not approved for early access

Node >=22.13.0; extract into a new folder, use synthetic data or a backed-up copy. No schema changes since RC45. Existing local loopback bind is unchanged; HTTP Host now accepts only localhost, 127.0.0.1 and [::1] with optional port. Reverse proxies/custom DNS/LAN are intentionally not supported. Browser requests with an Origin must match Host on mutations; native requests without Origin still need applicable auth/CSRF/idempotency.

- Run `node tools/uat.cjs` for automated non-browser suites. Run `node tools/uat.cjs --browser` for the existing partial browser runner when ready. RC50 planning UI not verified by browser.
- `node tools/source-fingerprint.cjs` prints source fingerprint. `node tools/release-gate.cjs UAT-SUMMARY-v150.json` checks current version, source hashes before/after QA, suite evidence, and browser. Old evidence without fingerprints is blocked. Fingerprint includes server, web, tools, static-demo, package, launchers and browser scripts; excludes logs/docs. It is not a signed attestation.
- Upgrade rehearsal: `node tools/upgrade-copy.cjs SOURCE NEW_COPY`; never promote automatically. Existing backups stay untouched.
- To modify a plan with a reservation, release the reservation in the reservation workspace first; release operator assignment first when applicable. Old stale reservations remain visible for recovery.
- See GAP-REGISTER-v150.md for acceptance scope. No production/early-access approval, no feature or design freeze. No local manual QA requested in this batch.
