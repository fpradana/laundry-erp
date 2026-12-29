# v0.66–v0.70 checkpoint
- v0.66: scoped order tracking, staff token issuance/revocation, separate responsive customer portal. Token not written into idempotency cache.
- v0.67: invitation-based booking, validation, idempotent submission, review, manual linking to POS. No automatic charge.
- v0.68: notification draft workspace with copy and archive; no external sender. Three additive tables, three new staff views.
- v0.69: domain-level source parity review in FEATURE-PARITY-v070.md; not full per-field audit.
- v0.70: wallet and loyalty ledger history endpoints and UI, scope checks, permanent code revocation on feature disable.

QA: 8 new HTTP scenarios, one schema upgrade; full suite 402 cases/scenarios (previous 393). Static demo byte-identical. Browser navigation blocked by administrator; no visual or interaction sign-off. See QA-v070.txt, QA-browser-v070.txt and PORTAL-API-v070.md. Still internal local development, no public deployment.
