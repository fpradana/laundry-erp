# RC39 internal development guide

Node >=22.13.0. Extract in a new directory, use synthetic data only. Database schema unchanged from RC36. Preserve backups. Use `node tools/upgrade-copy.cjs SOURCE NEW_COPY` for upgrade rehearsal. No local manual QA requested now.

New API reads: `/api/orders/stats`; `/api/orders/page?mode=pos&q=...&outlet=...&stage=...&late=1&sort=receipt&dir=asc&limit=30&offset=0`; `/api/orders/merge-candidates?order=ID&q=...`. Sorting supports created, receipt, stage, due, customer (customer access), total/remaining (payment access). Existing mutations are unchanged. Shift coverage appears in `/api/workflow/operators` only with attendance read access.

Run `node tools/uat.cjs` for isolated automated regression. `RUN_UAT.cmd --browser` optionally includes new RC39 browser runner; not executed in this batch. Release gate BLOCKED. Do not use as production approval.
