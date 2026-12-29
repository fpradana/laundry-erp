# v0.26–v0.30 — Workforce & production economics

- v0.26: employee directory with search, outlet assignment, salary and active status. Prevent status/outlet/role changes conflicting with open shifts or current order assignments.
- v0.27: shift schedule with overlapping schedule checks, manual WIB check-in/out, lateness and overtime minutes, cancellation, monthly filter. Overnight shifts belong to start month; no break deductions.
- v0.28: payroll snapshot of base pay and attendance, bonus, commission, manual overtime rate and deductions; draft, approval, cancellation, payment record, slip print. Duplicate period and expense posting blocked. Approved/paid periods reject new shifts. Payment is manual and only positive net pay posts one cash expense. Former employees can be selected for manual final payroll, no proration.
- v0.29: team productivity route, latest assignment counts and completed kg; not a time-and-motion study. Employee identity stays compatible with production assignments.
- v0.30: batch cost from actual valued stock usage plus manually entered utilities, labor and overhead. No unknown valuation treated as zero. Explicit confirmation if no material usage. Allocate by weight and conserve total rupiah. Finalization validates usage snapshot and locks further usage. Order contribution shows finalized batch costs only; always marked partial. No second cash posting.
- Feature management: payroll depends on employees and shifts; costing depends on materials (and upstream batch/inventory). Open shifts, payroll and cost drafts lock deactivation. Legacy records remain read-only. v0.25 storage fallback, new v0.30 key.
- UX: employee avatars, search, period controls, new payroll slip/detail, costing allocation table, responsive CSS additions. Browser interaction and visual review not verified.

## QA
32 core + 36 operations + 30 resources + 35 commercial + 33 workforce + 69 mocked DOM = 235 cases passed. 33 routes render in mocked DOM. See QA-*.txt. Chromium CLI navigation timed out; no successful browser test. Mock DOM does not validate browser behavior, accessibility, or visual quality.

## Outstanding
Real auth/RBAC and concurrency; payroll compliance, leave, breaks, proration, correction/reversal, tax/BPJS, bank integration; late costing corrections and historical unknown inventory valuation; actual time tracking per step, automatic labor allocation, margin by service, full general ledger; mobile, browser, printer and end-to-end QA. No live data or actual money movements. No deployment.
