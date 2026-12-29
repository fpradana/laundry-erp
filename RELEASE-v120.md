# RC20 — Internal development checkpoint

No local QA requested now. Node >=22.13.0; no new runtime dependency. Extract to a new folder, preserve RC14. Use a fresh synthetic database or `upgrade-copy` on a backup; never overwrite the original. See RELEASE-v106.md for synthetic demo. Later run the current candidate's ` .\RUN_UAT.cmd --browser ` in PowerShell (without surrounding spaces). The runner still references RC14 browser coverage, which is not yet updated for all RC20 screens. Non-browser suites were run on Linux Node 22.16.0.

## Experimental ledger

Enable financial_controls and accounting for synthetic data. Ledger permanen is inactive by default for both new and upgraded tenants, even if these features are enabled. Owner reviews the complete current projection and exceptions, then submits its digest with explicit confirmation. Activation is permanent through the app. Every successful authenticated idempotent mutation after activation checks the tenant's entire current projected ledger, posts new source entries in the same transaction, and rejects drift, exceptions or additions before the outlet's closed cutoff. Existing legacy reports continue to use the source projection; the new workspace reports from posted entries. Posting does not create external payments. No reopening, source drift repair workflow, automatic adjusting entries, formal opening balance import or accounting certification. Raw administrator access is not tamper-proof. Inconsistent source data can block all authenticated business mutations for that tenant; owner can inspect counts and source references via GET, not bypass the checks. Do not activate on live data. Full re-projection on mutation is potentially expensive; not load tested. Closing uses inclusive historical WIB day, independent per outlet; no reopen. Existing monthly archive remains independent.

## Capacity / referral

Machine reservation refers to current production plan version, kg only, same outlet, correct stage and ready machine without active batch at reservation time, no overlapping valid plans for same machine. One order per slot; advisory only, actual batch can still be created independently and machine status may change. Changed/removed plan, changed quantity, incompatible stage or expired slot requires review; release or re-reserve. No machine-time optimization or multi-order batching of reservations.

Loyalty overview uses current tier, points, and completed order counts, scoped to authorized outlets. Referral requires owner, customers/loyalty permissions, same outlet, distinct customers, before first order, no duplicate or cycle; immutable, no points or discount awarded. No referral campaign execution, consent capture or payout. Existing permissions/features unchanged; new workspaces inherit dependencies rather than adding feature keys. Ledger mode cannot be disabled once activated.

Technical gate BLOCKED; do not use in production.
