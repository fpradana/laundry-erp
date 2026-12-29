# Prioritized remaining gaps (internal source review, not comprehensive parity certification)

| Priority | Gap | Acceptance evidence required |
|---|---|---|
| P0 | Experimental posted ledger correction/reopening, independent posting semantics, performance of full projection checks | Complete financial lifecycle tests including all refund, inventory, payroll, credit and correction paths; accountant review; no lockout on valid operations |
| P0 | Tenant/field authorization across all endpoints and direct mutation paths | Negative matrix per endpoint, independent security audit |
| P0 | Browser regression since RC6 | Populated desktop/mobile run including new ledger, referral and reservation workflows; screenshots |
| P0 | Backup/restore with active posted ledger and closed periods | Rehearsal on copies, integrity verification, documented recovery |
| P1 | Actual batch capacity reservation enforcement and operator assignment | Concurrent slot/batch conflict tests, exception and rescheduling workflow |
| P1 | Referral rewards, configurable loyalty, consent management | Explicit eligibility, reversals, duplicate prevention, opt-out |
| P1 | Accounting integrations, bank transaction matching, invoice corrections | Reconciliation and immutable correction workflow |
| P1 | Advanced POS and hardware | Printer/scanner, order changes after payment, split/merge with accounting guarantees |
| P1 | Performance | Representative populated dataset and load tests, latency/throughput measurements |
| P1 | Visual quality | Responsive and accessibility evaluation, keyboard and empty/error/loading states |
| P2 | External integrations | Safe webhook transport, provider onboarding, rate limits and delivery retry |

Existing feature register remains unchanged (47 keys). No release approval, feature freeze, or design freeze. Some RC15–20 targets are deliberately partial; this register is a prioritized source review rather than a field-by-field audit.
