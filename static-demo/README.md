# Laundry ERP v0.35
Static functional prototype; 37 application routes. No cloud or paid dependency. Extract ZIP then open index.html in a desktop browser, or serve directory with `python -m http.server 8000` and open http://localhost:8000. Data is browser-local; backup JSON via Settings. Use synthetic data only. Do not use in actual business before production and security QA. Existing v0.30 local storage is read as fallback when available in same browser origin; prior key is not overwritten. Browser origin differences can prevent migration.

## Try commercial workflows
1. Open Pelanggan, choose Detail and edit customer profile. Open Membership & loyalti and enroll a customer. A completed, paid order created after enrollment earns points. Use points in POS in multiples of ten.
2. In Promosi & voucher, create an active voucher (e.g. HEMAT10, 10%, min Rp10,000, quota 100, future end date). Enter code on a new POS order; don't combine manual discount or points.
3. In Deposit pelanggan, record a synthetic top-up for a customer. In POS create an order and specify deposit amount; remaining payment may be recorded externally. Deposit redemption is not new cash. Open order payment/refund for subsequent deposit use or restoration.
4. In Corporate & B2B, make a contract for Hotel Aruna (example). Enter term and limit. Make a new POS order with credit checkbox selected, advance production through QC and packing. In Invoice korporat select completed outstanding orders for one contract/outlet. Record partial or full invoice payment. Credit exposure and order balances update.
5. In Feature management, disable optional features without deleting history. Open financial obligations lock deposit/credit deactivation.

## QA
`node test-domain.js && node test-operations.js && node test-resources.js && node test-commercial.js && node test-workforce.js && node test-accounting.js && node test-modules.js`
See CHANGELOG-v025.md and QA output files. 270 automated domain/mock DOM cases passed; browser QA blocked by ERR_BLOCKED_BY_ADMINISTRATOR. No real payment, immutable ledger, automatic scheduled invoicing, multi-user synchronization or backend.

## Try workforce and costing
1. Open Karyawan, edit a synthetic employee. In Shift & absensi schedule a shift with WIB timestamps, then record check-in and check-out. Closed shifts contribute actual minutes, lateness and overtime.
2. Open Payroll, create a monthly draft for that employee. Enter manual bonus, commission, overtime rate and deductions. Approve (demo), then record payment reference. Positive net pay posts one expense in Keuangan. Print the paid slip if popups are enabled.
3. In Produktivitas tim, review order counts and kg attributed to the latest assigned operator.
4. Create a completed production batch with valued material usage or explicitly confirm that no materials were used. In Biaya produksi enter utility, labor and overhead amounts. Review allocation and finalize. Order contribution is partial and not net profit.
5. Old shift/payroll/cost registers remain read-only. The new workflows are separate; do not migrate legacy draft amounts as real payment.

Limitations: manual attendance and payroll policy, no real bank transfers, PPh 21/BPJS, legal overtime rules, leave or proration; WIB only and shift period based on start. No automatic labor allocation or service margin rollup; unknown historical consumption valuation needs a future correction workflow. Draft approval and period lock are local demo rules, not a regulatory payroll process. Browser QA timed out.

## Try accounting and treasury
1. Open Jurnal & akun; inspect exception panel, journal details, and Chart of accounts. Add synthetic opening balances using Jurnal manual (e.g. Debit Kas tunai 1000, Credit Modal 3000, Rp100,000). Do not duplicate transactions from other modules.
2. Create and complete a POS order. Journal shows advances before completion, service revenue and allocation on completion. Deposit use is not new cash.
3. Approve and receive a PO. Open Utang pemasok, record a partial settlement with reference. Verify Keuangan and Jurnal & akun.
4. In Rekonsiliasi kas open a shift, record a new cash payment, close with physical count; add a bank balance snapshot as required. Differences require notes and do not automatically post.
5. In Laporan keuangan select dates, inspect Neraca, Laba rugi, Neraca saldo, Buku besar and Mutasi kas. Statements consolidate all outlets. Review source warnings first; reports are provisional, not statutory or audited.

See CHANGELOG-v035.md for accounting policies, gaps and QA. Run all Node tests and optionally `python qa-browser-v035.py` with Playwright and Chromium installed.

## v0.40 checkpoint
See [CHANGELOG-v040.md](CHANGELOG-v040.md) for enterprise configuration and limitations. Run `node test-enterprise.js` in addition to previous suites. `node test-modules.js` now covers 42 routes. `python qa-browser-v040.py` requires Playwright and Chromium; this environment blocked navigation. Demo account switch is intentionally not authentication. Do not use real business data.
