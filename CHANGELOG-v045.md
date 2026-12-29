# Checkpoint 45

| Milestone | Implemented scope | Remaining |
|---|---|---|
| 41 | Relational SQLite schema, master-only migration & dry-run | Historical full data migration |
| 42 | HTTP API, order/service/customer persistence, basic UI | Remaining 42-screen workflows |
| 43 | Scrypt login, session, CSRF, tenant/outlet filtering, dynamic viewer/editor permissions | Full permission granularity, production auth hardening |
| 44 | Transactional mutations, optimistic version, idempotency, append-only audit trigger, QC guard, payment guard | Full immutable accounting, concurrency/security/load testing |
| 45 | Local Windows setup/start/QA scripts, event outbox and read view, separate static demo | Real integrations, webhook worker, deployment, UAT |

QA: 31 HTTP + 4 migration scenarios + 297 existing tests = 332. Browser failed with administrator navigation policy; static mocked DOM does not replace UI testing. Windows commands not tested on Windows. No paid dependencies. Source v0.40 copied unchanged. SQLite chosen as local engineering decision, not production database selection. See README and ARCHITECTURE for detailed limitations.
