# Prioritized release risks
| Priority | Risk | Required disposition |
| --- | --- | --- |
| P0 | Unauthorized data or mutation across tenant/outlet, revoked permissions, replay | Negative role/scope tests and independent security review |
| P0 | Money/ledger corruption through duplicate or stale mutation/refund | Exact IDR, atomic rollback, reconciliation, finance review |
| P0 | Lost data during recovery/upgrade | Verified copy, sidecar constraints, real Windows upgrade/restore and failure rehearsal |
| P1 | Full browser smoke not completed; current local Chromium install incomplete | Genuine CI browser evidence, then visual/keyboard acceptance |
| P1 | Unbounded positive receivables list and mixed workload unmeasured | Preserve legacy API contract; plan bounded report with caller/tests; workload benchmark |
| P1 | Local HTTP/in-memory rate limit, internet exposure unsupported | Keep loopback-only; no public hosting without separate security design |
| P1 | Conditional features without business policy approval | Founder/customer scope decision and configuration review; no real data |
| P2 | Public demo/portfolio polish | Defer until product main is stable; retain static-demo/history |
