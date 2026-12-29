# RC36 internal release guide

Node >=22.13.0. Use synthetic data only. Extract into a new directory; preserve RC33 and existing database backups. Additive schema; use `node tools/upgrade-copy.cjs SOURCE NEW_COPY` for migration rehearsal.

Enable bank_reconciliation (treasury and accounting dependencies). The Mutasi rekening workspace allows selecting outlet, bank or QRIS, and date range. Import normalized CSV pasted into the dialog, e.g.:

```csv
date,reference,amount
2026-12-01,TX001,50000
2026-12-01,TX002,-1500
```

References must be stable and unique per account/outlet. No native bank format, quoted fields, thousands separators, or automatic matching. Use Review to choose a source journal, confirm manually, and use Lepas with a reason to undo a match. Match history is retained, although the UI only shows current match state. No ledger postings or bank transfers are generated. Not a bank balance certification; no aggregate settlement/fee matching, date tolerances, or correction of imported rows. Filter to the imported period after import.

Loyalty & referral: owner with loyalty enabled can change tier earning rates. Only new orders receive new rates. Existing redemption and completion rules remain unchanged.

`node tools/uat.cjs` runs non-browser checks; later `RUN_UAT.cmd --browser` runs the inherited RC33 browser suite (new RC36 UI not covered). No manual QA requested now. Release gate BLOCKED.
