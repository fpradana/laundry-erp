# Developer scope freeze — RC107 synthetic candidate
This is a proposed developer completion point, not founder sign-off or production acceptance. Evidence below is cumulative automated scope, with repeat execution required on the exact candidate. Prior candidate artifacts are historical, never relabeled.

| PRD | Automated evidence | Remaining acceptance |
| --- | --- | --- |
| P01 | core-pilot-http, production-board, dashboard-finance-scope; tenant/outlet/role denial | Founder scope and independent security |
| P02 | core-pilot-http, financial-concurrency-recovery, core-browser-106, transaction-feedback107 | Cashier real device and receipt/peripheral acceptance |
| P03 | production-board, production-responsive, core-browser-106 | Operator synthetic UAT |
| P04 | core-pilot-http, production-responsive, core-browser-106 | Operator review of QC and rewash wording |
| P05 | financial-concurrency-recovery, read-snapshot-and-finance, modal-retry107 and transaction-feedback107 | Independent reconciliation/finance review |
| P06 | core-pilot-http, core-browser-106, transaction-feedback107 | Human handover denial/retry review |
| P07 | dashboard-finance-scope, ledger-scope-volume, dashboard-finance-responsive106 | Independent all-date projection acceptance, scope limits |
| P08 | mixed-outlet-workload, recovery suites and virtual Windows CI | Physical clean installation, upgrade, restore and peripherals |
| P09 | cashier, receivables, production, dashboard and feedback browser checks | Human visual/keyboard/device assessment |
| P10 | source fingerprint, exact manifest, GitHub package gate | Signed disposition of all seven gates |

No new modules, integrations, demo, or architecture rewrite in freeze. Continue code work only for evidenced defects or a user-approved requirement. Run RELEASE-ACCEPTANCE-RUNBOOK.md on synthetic data with named reviewers and evidence. Never approve production automatically. Owner signs approved scope and explicit real-data authorization separately.
