# RC80 — consolidated defect review

Provisional scope: 48 features, 85 application tables; no migration. Prior RC76 gap register remains relevant.

| Domain | Result | Open issue |
|---|---|---|
| Frontend | HTTP error status retained; detached shared modal guarded | Actual browser rendering, all custom modal flows, keyboard/screen reader and mobile acceptance |
| Recovery | Destination sidecar guard and non-file rejection | Windows installation, crash/power-loss rehearsal, external concurrent filesystem access |
| Finance and inventory | Prior RC76 protections retained; regression | Independent accounting review, historical remediation, actual operator workflow |
| Security | Prior RBAC regression retained | Independent security assessment, full endpoint matrix |
| Workload | Prior synthetic benchmarks retained as test suites | Representative sustained workload with real operational patterns |
| Release | Scope remains proposed, no real data approval | Current browser run and seven human acceptance categories; explicit human release decision |

Do not use production data. Prefer defect closure based on actual browser/operational QA instead of further version-only iterations.
