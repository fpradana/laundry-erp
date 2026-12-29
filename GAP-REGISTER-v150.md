# RC50 — Domain-level early access readiness review

Evidence basis: RC45 gap register, v0.70 parity register, current full-stack modules, historical changelogs, and automated RC50 tests. Not exhaustive per-field parity, independent penetration testing, or accounting certification. 'Implemented subset' means not fully accepted. No real data or internet deployment approved.

| Domain | Implemented subset / evidence location | Open acceptance or scope gap | Priority |
|---|---|---|---|
| POS | server.cjs, commercial.cjs, pos-adjust.cjs, test-rc28/39/45 | Browser lifecycle incl. policy, split/merge restrictions, fractional/paid splits, receipt hardware | P0 |
| Production | resources.cjs, workflow.cjs, completion.cjs, test-rc24/33/42/50 | Actual attendance/start, overtime, batch overrun, multi-order reservations, browser UAT | P1 |
| Garment/QC | resources.cjs, advanced.cjs, readiness.cjs, workflow.cjs | Photo evidence, hardware, advanced correction and compensation reversal | P1 |
| Pickup/delivery | resources.cjs, portal.cjs | Fee integration, scheduling, proof/driver workflow verification | P1 |
| CRM | commercial.cjs, readiness.cjs | Consent, cross-outlet identity, data lifecycle review | P1 |
| Loyalty/marketing | commercial.cjs, redemption.cjs, completion.cjs, workflow.cjs | Liability accounting, consent and actual delivery; reward/reversal browser QA | P1 |
| Corporate | commercial.cjs | Contracts, scheduled billing, credit note, complex adjustments | P1 |
| Inventory | resources.cjs | Returns, transit loss, unit conversion, lot/expiry | P1 |
| Procurement | resources.cjs, enterprise.cjs | Supplier invoice matching, returns, multi-level approval | P1 |
| Machines | resources.cjs, completion.cjs | Utilization history, overrun handling, spare parts | P1 |
| HR/payroll | finance.cjs, workflow.cjs | Actual shift attendance/start enforcement, statutory payroll, payslips | P1 |
| Costing | finance.cjs | Per-order/service allocation and labor cost completeness | P1 |
| Accounting | finance.cjs, completion.cjs, posted-audit.cjs | Generalized corrections and drift recovery, independent accountant review, realistic ledger-on disk/write workload | P0 |
| Treasury | finance.cjs, statement.cjs | Native statements, aggregate settlement, fees, date tolerance, balance certification | P0 |
| Enterprise | enterprise.cjs | Royalty contract history and accounting integration | P1 |
| Security/admin | server.cjs, db.cjs, recovery.cjs, test-security-http and test-rc50 | Independent auth audit, deployment threat model, recovery drill, TLS if external deployment contemplated | P0 |
| Integration | Outbox/ack and manual drafts | Signed delivery transport, WhatsApp/payment/hardware integrations | P1 |
| Customer portal | portal.cjs | Internet readiness, public enrollment, privacy and payment | P0 for public use |
| UX/QA | web/, tools/uat.cjs, tools/release-gate.cjs | Browser regression since RC6, actual visual/accessibility and task acceptance, Windows install | P0 |
| Performance | test-rc28/39/45-volume | Disk-backed concurrent writes with real-like history and ledger active; unbounded master/planning lists | P0 |
| Static demo | static-demo/ | Separate legacy demo, not current full-stack feature parity | P2 |

## Acceptance gates (not passed by a suite count alone)

1. Synthetic-data browser QA on Windows for POS, operator, loyalty, bank, ledger, recovery, and all newly added screens. Capture desktop/mobile and console. Existing RC39 browser script is partial; add missing paths before calling it comprehensive.
2. Permission matrix: owner, editor, viewer, no access, different outlet, different tenant; verify response fields, mutation/replay, export and direct URL. Independent security assessment.
3. Accounting: independent review of opening/closing, reversal, refunds/compensation, reconciliation, exceptions and backup/restore; ledger active and disabled.
4. Performance: representative disk-backed dataset, simultaneous reads/writes and recovery, no business invariant violation; measure actual p95/p99 and memory without hardcoding SLA from RC45.
5. Installation and hardware: clean Windows setup, upgrade copy, restoration drill, label/receipt printer and scanner if in release scope.
6. Pilot UAT with synthetic data and documented scope acceptance. Only then consider early access. Production approval remains separate.
