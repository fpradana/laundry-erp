# RC95 — open defects and acceptance gaps

Internal synthetic validation only; prior gap registers remain applicable.

| Domain | Change | Remaining |
|---|---|---|
| Financial correction | Reversal link audit | Correction workflow acceptance, financial expert review, full accounting edge cases |
| Procurement | PO status/receipt guard | Audit remaining inventory/production lifecycle, representative operational UAT |
| Authentication | Login/password reset lock-bound checks | Process-local rate limiting, read races, full independent security review |
| RBAC | Owner reset reauthorization and changed target guard | Full endpoint/permission matrix not complete |
| UI | Login duplicate submit/detached response guard | Browser visual and accessibility acceptance, other custom dialogs, response cookie behavior |
| Release | Automated tests and source-bound evidence | Browser, Windows hardware/recovery, visual, independent finance/security, representative workload, synthetic pilot, explicit approval |

No real data or production approval. No new schema/feature scope. RC96–100 remain targeted maintenance, not a guaranteed release date.
