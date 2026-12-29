# Laundry ERP — CP01–CP03 handoff | 29 December 2026
Repository: fpradana/laundry-erp (private). Branch: work/cp01-cp03-release-foundation. Main baseline 9cd880f88e92255a93079fba116ddb9ad26a8c2b. Original source fingerprint preserved. 
- CP01: exact 1,145-file RC100 import, verified 1,144 manifest entries; shared Universal AI Kit seven files + supporting docs/license hashes match. Added contract and GitHub Actions synthetic regression/browser workflow. Not deployed.
- CP02: PRD, six-checkpoint roadmap and prioritized risk register; scope proposed, not pilot authorization. 
- CP03: independent disk-backed HTTP rehearsal using real synthetic flows, five actors across two tenants/two outlets, six labeled cases. Includes receipt/replay, cross-tenant/outlet authorization, operator financial redaction, CSRF denial, stale and overpay rejection, QC rewash, partial refund, balance settlement, unpaid handover denial, final-state and audit/outbox checks. No runtime changes necessary for tested flow.
- QA: Linux Node 24.24.0, 75/75 historical automated suites rerun PASS, before/after fingerprint exact; new rehearsal 6/6 PASS; package preflight 1,144 PASS. Node 22 CI not yet verified. Local browser attempted but missing Chromium binary; CI pending. Evidence in docs/engineering/evidence, no real data.
- CI: standard Linux runner planned; separate automated and browser jobs, browser combined QA+handover. No CD, no production release.
- Release remains BLOCKED (all seven human gates remain pending). No real data. Main not merged.
- Next: CP04 targeted security/financial defect review, representative mixed workload, independent finance/security assessment; CP05 CI browser evidence, mobile/desktop/accessibility and visual refinement; CP06 package/upgrade/rollback, signed acceptance.
