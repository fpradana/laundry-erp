# RC74–RC76 — procurement, inventory and invoice integrity

Baseline RC73. Provisional feature freeze retained. No new feature flags or schema migration.

- RC74: validate PO receipt quantities and cumulative rounded values against stock movements before PO status changes, receipt and supplier payment. Reject inconsistent supplier-payment outlet references before further writes (HTTP 409). Audit includes orphan receipts and wrong stock-move outlets. Existing payment limit and transaction protections remain.
- RC75: validate transfer item identity, outlet/SKU/unit consistency, status, amount, movement count and signed quantity/value against the recorded transfer before status changes. Extend read-only operational audit with these checks and orphan transfer movements. Verified Restore and Upgrade Copy inherit the checks. No automatic repair.
- RC76: corporate invoice reads now require both corporate and payments read permission; invoice payment requires payments editor permission in addition to corporate editor. Current permissions are checked before idempotency replay. Invoice navigation follows the read permission requirement. Corporate credit profile access remains a separate permission. Login and sidebar version updated.
- Added one HTTP/operational regression suite (three scenarios) using isolated synthetic database and deliberately inconsistent fixtures. Static demo unchanged. Browser and manual acceptance remain outstanding.
