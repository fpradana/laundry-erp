# RC101 — scoped cashier responsive refinement
Internal candidate, not production-approved. RC100 remains immutable on main. Node >=22.13; synthetic data only.
- Mobile cashier uses compact three-column metrics and two-column outlet/stage filters; search remains full width; key touch controls minimum 44px.
- No changes to SQLite schema, feature flags, financial or authorization logic, static-demo, or data migration.
- Use node tools/preflight.cjs --manifest and node tools/uat.cjs --browser --handover on the current package, plus both qa HTTP rehearsals and qa/pos-responsive.py.
- New manifest and source-bound acceptance document for 1.0.0-rc.101; previous QA evidence remains historical. Browser visuals and Windows, hardware, independent security/finance, representative workload and synthetic customer UAT still require acceptance. Release remains BLOCKED until explicit founder decision.
- CI packages only after both automated/browser jobs pass; artifact is a candidate source ZIP, not an installer or deployment.
