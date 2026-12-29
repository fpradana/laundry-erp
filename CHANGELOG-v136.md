# RC36 — Statement matching and loyalty rates

Based on RC33. Three increments: RC34 bank/QRIS statement import; RC35 controlled matching and release (replaces the planned POS optimization for this batch); RC36 tier earning rates.

- New `Mutasi rekening` workspace uses a restricted pasted CSV (`date,reference,amount`), max 200 rows per request; signed integer IDR, valid WIB dates, unique reference per tenant/outlet/account. A duplicate rejects the entire batch.
- Exact date and signed amount candidates from projected source journals, one active match per statement row and source/account. Explicit confirmation; ambiguous choices not automatically resolved. Release requires current match ID and reason. Append-only row/match/release history, drift indication, no journal mutation. Matching blocked if outlet source exceptions exist. Read range at most 31 days/500 rows, up to 20 candidates per row.
- Loyalty owner can configure Silver/Gold/Platinum points per Rp10,000 (0–100); old default rates 1/2/3 retained. Rates snapshotted at order creation using existing tier_rate. Redemption rules unchanged. Optimistic policy version and audit log.
- Correct sidebar version label. Four additive tables, three indexes, append-only triggers. Feature keys remain 48. Existing bank reconciliation toggle/permissions reused.
- 43/43 non-browser suites passed; 7 added scenarios (4 HTTP, 1 upgrade, 2 CSV parser). Browser not run; no production approval.
