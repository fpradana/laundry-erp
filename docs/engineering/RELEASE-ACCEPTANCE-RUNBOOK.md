# Release acceptance runbook (synthetic only)
Candidate: identify exact commit, version, source fingerprint and package SHA256. Do not use existing customer data. Record environment, operator, timestamp, expected/actual and evidence per row. A failure remains open until fixed and reverified; no self-approval of independent gates.

| Gate | Procedure and evidence | Required reviewer |
|---|---|---|
| Scope | Approve proposed core/conditional/excluded features in PRD and acceptance-scope registry; explicitly keep excluded integrations disabled in the pilot configuration. Record approval separately. | Founder |
| Browser visual | On desktop and real phone: cashier order, payment, receipt; operator stages/QC; owner reports. Review keyboard focus, overflow, errors, empty states and localized IDR. Attach screenshot/task result. | User/operator |
| Windows operations | On clean target Windows machine with Node >=22.13, extract verified source archive to a new folder, run CHECK_LOCAL.cmd --manifest then SETUP_LOCAL.ps1 (synthetic credentials) and START_LOCAL.cmd. Verify loopback health, login and restart. Never overwrite a live database. Use tools/upgrade-copy.cjs SOURCE NEW_COPY and verify copy separately with CHECK_LOCAL.cmd --db NEW_COPY. Record rollback rehearsal and optional printer/peripheral hardware. | Target machine operator |
| Security | Review login/session lifecycle, permissions, tenant/outlet isolation, CSRF, replay, account deactivation and feature changes against test evidence; inspect conditional modules actually approved. Record findings, remediation and retests. | Independent reviewer |
| Finance | Reconcile sampled orders/payment/refund/credit (if enabled), completion, cash and reports against sources, verify exact integer IDR and restore totals. Confirm business rules for conditional accounting flows; do not alter tax/credit assumptions unilaterally. | Independent financial reviewer |
| Workload | Agree actual outlet/peak-user/history targets. Run representative disk-backed workload and prolonged soak on target hardware, collect p95, errors, recovery and storage evidence; compare to agreed thresholds (not the small lab run). | Target operator/reviewer |
| Synthetic UAT | Cashier/production/owner execute P01–P10 in PRD with synthetic examples and sign off defects. | Pilot users |

No real data authorization until separate approval. Hosted Windows CI is only virtual. Candidate is not an installer. Archive/restore commands create new paths; manual promotion of an accepted copy is a separate controlled action.
