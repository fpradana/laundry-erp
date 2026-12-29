# RC100 — 1.0.0-rc.100

- RC96: receivables use a single SQL statement with tenant/outlet restriction, separate payment and refund sums, positive outstanding filter and deterministic ordering. Output shape and accounting access policy preserved.
- RC97: local backup/restore refuses canonical destination paths reserved for source SQLite sidecars even if currently absent. Existing destination and sidecar guards retained. This is not a guarantee against concurrent hostile filesystem modifications.
- RC98: disk-backed synthetic read workload: 4,000 orders across two outlets plus 100 from another tenant, two payments per order, selected refunds, 20 reads in groups of four. Tests validate exact outstanding balances, excluded settled and incomplete orders, permission revocation and scope. No write load or production performance certification; report remains unpaginated.
- RC99: source fingerprint root-level executable/launcher entries must be regular non-symlink files. Non-Windows symlink fixture; Windows runtime remains untested.
- RC100: consolidated regression and baseline assessment; no schema or feature flag changes. Static demo remains unchanged. Browser and human acceptance required; release not approved.
