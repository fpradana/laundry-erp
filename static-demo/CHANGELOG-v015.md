# v0.11–v0.15 — Production & fulfillment

- v0.11: production board/list, SLA relative time, overdue/priority/search filters, operator assignment by outlet.
- v0.12: machine batch planning, capacity validation, machine/order reservation, start/finish/cancel; completion advances every included order one stage. Machines are generic assets (washer/dryer compatibility and mix rules not enforced yet).
- v0.13: unique numeric garment/bag label, printable Code 39 SVG, keyboard-wedge/manual code search, condition and packing/issue histories. No QR or scanner hardware validation yet.
- v0.14: four-item QC checklist, required failure notes, rewash to Cuci, mandatory pass for QC-enabled workspaces; existing complaint/incident register retained separately. Existing labels must be packed before QC exit and final handover.
- v0.15: pickup/delivery schedule, courier, manual handover evidence, cancellation reason, order transition guards and paid delivery completion. Fee is an estimate, not posted to invoice or accounting. Old delivery register retained as read-only archive.
- Feature flags: batch and tags optional; batch depends on assets. Active operations prevent disabling dependent modules or incompatible presets. QC can be omitted when configured off and no failed inspection remains pending. Existing POS flags preserved.
- Fresh demo only: example completed historical operations, operator and machine. Existing v0.10/v0.6/v0.3 local storage is migrated additively when same-origin access permits; never overwrites previous version's storage key. Browser file-origin storage behavior varies.

## QA
- 32 domain regression + 36 operations domain + 47 mocked DOM/module checks = 115 passing assertions/tests.
- Real browser attempt blocked by ERR_BLOCKED_BY_ADMINISTRATOR. No browser interaction, screenshot, scanner decoding or print hardware certification.
- Run `node test-domain.js && node test-operations.js && node test-modules.js` from this folder. Run `python qa-browser-v015.py` in a permitted environment with Playwright/Chromium installed.

## Known limitations
Static local demo only, no server database, actual authentication, concurrent users, real-time notifications, external integrations, QR, garment photos, driver route optimization or accounting posting of delivery costs. Batch weights for mixed or piece-only orders are manual. No machine type compatibility or separate per-customer load policy. Running batch cannot be canceled (maintenance recovery workflow remains backlog). Complaint register is not an integrated compensation workflow. No migration/import from downloaded JSON implemented in this batch. Do not use real customer data.
