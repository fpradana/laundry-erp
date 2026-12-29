# Fresh & Fabric — Laundry ERP engineering contract

## Mandatory boundaries
- Baseline RC100: GitHub main at 9cd880f88e92255a93079fba116ddb9ad26a8c2b. Keep the recovered archive/evidence unchanged; develop on work branches.
- Read docs/product/PRD.md and docs/engineering/HANDOFF.md. Load only relevant .agents/skills: token-efficiency and software-engineering; financial-security for money/RBAC and anti-slop for UI. The vendored shared skill distribution is Universal AI Kit (7 skills, notices in docs/ai/THIRD_PARTY.md).
- Synthetic-only local-first Node.js + SQLite. No production deploy, real customer data, destructive migration or automatic release approval. Keep full-stack web separate from static-demo.
- Preserve tenant/outlet scope, server-authoritative role and feature checks, integer IDR, version/idempotency, atomic transactions, audit/outbox, and backup/recovery. Do not invent accounting or customer policies.
- Preserve RC100 manifest and evidence as historical baseline. Any runtime-source change needs a new version, source-bound test evidence, and appropriate new manifest; never relabel historical PASS as current.
- Run targeted regression then full UAT; do not weaken existing assertions. Browser/Windows/peripheral, security, financial and pilot UAT need independent evidence. Report PASS, FAIL, NOT_RUN, or BLOCKED honestly.
- Keep scope narrow and handoff current: branch, commit, tests, evidence, risk, and next action.
