# RC64 — Delta to RC60 acceptance register

No approval or scope expansion. All seven manual reviews remain pending; refer to GAP-REGISTER-v160.md and tools/acceptance-scope.json for the existing domain inventory.

| Area | New evidence | Remaining gaps |
|---|---|---|
| Financial recovery | Active bank/QRIS statement consistency in read-only verified restore, including posting disabled; tested injected drift | General corrections, aggregate settlement, bank fees, independent accounting approval |
| Production | Active batch consistency audit; tested stage/load fault injection | Actual batch overruns, attendance and hardware acceptance; no automatic repair |
| Security | Transaction-bound session/permission check tested using second connection at lock boundary; existing two-process tests retained | Full endpoint/role matrix, login/logout/public/read race review, independent assessment |
| Load | Two processes and file SQLite with 1,000 historical advance payments and active ledger; 32 writes | Larger and more heterogeneous history, completed orders, prolonged mixed reads/writes, Windows/disk failure, latency budgets |
| UX/operations | No workflow or style redesign; RC60 scope maintained | Browser/visual acceptance, Windows and recovery rehearsal, hardware, synthetic UAT, scope approval |

Audit checks current active workflows only; neither audit nor restore automatically repairs or promotes any database. Do not use real data. Release remains blocked.
