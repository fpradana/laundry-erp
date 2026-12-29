# RC60 — Consolidated acceptance and proposed freeze register

Basis: RC50 domain register and RC54/58 deltas, actual feature registry in server/db.cjs, existing automated evidence. Not a comprehensive field-level audit. Scope proposal is synthetic-only, not a runtime feature gate. No early-access or real-data approval. Existing defaults are unchanged.

| Review area | Current evidence | Remaining acceptance / disposition |
|---|---|---|
| POS, customer, services, basic financial transaction | Automated HTTP; server pagination and read-volume fixture; paid adjustment restricted | Browser task execution, hardware, operator review, complex paid split/merge excluded from proposed pilot |
| Production, machines, garment & QC | Schedule/reservation locks, shift planning, tags, QC/exception workflows | Real operator tasks, batch overruns, attendance, printer/scanner, large Kanban |
| Administration and RBAC | Viewer/editor, branch/tenant, replay and session regression | Full permission matrix and independent security review |
| Commercial and loyalty | Earning/redemption/referral controls; draft cancellation | Explicit pilot scope, consent, liabilities, no external delivery |
| Inventory, procurement, HR | Existing subset and HTTP regression | Operator UAT, returns and statutory payroll acceptance |
| Accounting/treasury | Permanent ledger opt-in, reconciliation, verified restore, initial disk concurrency | Independent financial acceptance, generalized correction, fee and aggregate settlement support, representative workload |
| Enterprise | Existing local multi-outlet/hub subset | Cross-outlet and corporate acceptance; no implied full feature parity |
| External integrations & customer portal | Local prototype and outbox | Excluded from proposed pilot; no public exposure or payment integrations |
| UI/accessibility | RC58 markup/logic checks and browser automation | Actual desktop/mobile review, keyboard/screen-reader, issue disposition |
| Operations | Read-only preflight, copy-only upgrade, verified restore | Windows installation/recovery/hardware drills |
| Release | Source-bound technical QA and evidence assessor | Seven human review records; formal human decision still required even when evidence complete |

## Freeze recommendation
Freeze scope expansion provisionally, not design or production readiness. Changes limited to defect correction, usability, security, and acceptance evidence until an explicit scope decision. Core classification is a proposal for testing, not a guarantee of maturity; conditional features require individual approval before inclusion. Do not use real customer or financial records. Public deployment, LAN and cloud integration remain out of scope. See `tools/acceptance-scope.json` for every feature key and seven review categories.

Actual RC60 result: 56/56 non-browser suites passed, browser failed before login due to ERR_BLOCKED_BY_ADMINISTRATOR. All seven manual review categories pending. Neither gate approves release.
