# v1.00 RC1 — Internal release candidate (not approved)
Baseline: v0.95. Fresh & Fabric retained. Static demo and schema unchanged (61 tables, 45 features).

| Milestone | Scope |
|---|---|
| v0.96 | Read-only source reconciliation (9 additional checks); accounting excludes invalid account/method, amount or date from projection and lists exceptions. |
| v0.97 | Concurrent payment optimistic locking regression; deposit refund and handover accounting regression; health endpoint reports package version. |
| v0.98 | Keyboard skip link, main focus on navigation, nav controls relationship, scoped table headers, alert semantics; markup test only. |
| v0.99 | Non-overwriting upgrade-copy command: consistent SQLite copy, revokes copied sessions and portal grants, runs structural and business checks. No automatic promotion. |
| v1.00 RC1 | Release gate and browser runner with ephemeral test port; 25 non-browser suites passed, browser blocked. |

14 added automated cases (5 HTTP, 5 data, 3 gate, 1 UI markup). 490 cumulative cases/scenarios using the same counting convention as prior checkpoints. Browser not included. Gate BLOCKED. Do not use live data or expose to internet. Manual review and outstanding feature/financial gaps remain.

Accounting projection remains mutable, not a permanent ledger. Invalid entries are excluded and exceptions shown; a balanced trial balance alone is not proof of accurate reporting. Audit checks detect, not repair. Upgrade copy is a rehearsal on a separate file; stop writes before final cutover and retain original and secure backup.
