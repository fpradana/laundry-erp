# Release checklist — 1.0.0-rc.1
Status: BLOCKED / internal evaluation only. Node >=22.13 with node:sqlite (tested 22.16.0). No paid services required. Local bind only.

## Fresh synthetic workspace on Windows
Extract to a new folder. Run `SETUP_LOCAL.ps1` using PowerShell, then `START_LOCAL.cmd`. Do not run setup again on an existing database. Open http://127.0.0.1:8080. Use dummy data only until release approved.

## Automated UAT
`RUN_UAT.cmd` runs 25 suites against disposable fixtures. To include browser, install Python Playwright and Chromium locally, then `RUN_UAT.cmd --browser`. Review `uat-results/<run>/summary.json` and logs. Run `node tools/release-gate.cjs "uat-results/<run>/summary.json"` to check completeness. Exit 2 means blocked; exit 0 means requested technical checks pass only, NOT release approval. The gate checks evidence format/version, not authenticity or manual review. Do not edit results to force pass.

## Upgrade rehearsal (separate database)
Stop the old server for final backup/cutover; rehearse on a consistent copy first. Do not overwrite original.
```
node tools/upgrade-copy.cjs "C:/old/data/laundry.sqlite" "C:/safe/laundry-rc1-copy.sqlite"
node server/recovery.cjs verify "C:/safe/laundry-rc1-copy.sqlite"
node server/check-data.cjs "C:/safe/laundry-rc1-copy.sqlite"
node server/source-audit.cjs "C:/safe/laundry-rc1-copy.sqlite"
```
Destination must not exist; parent directory must exist. Copy contains ALL tenants and password hashes; protect it. Copied sessions and portal grants revoked; source unchanged. Exit 2 indicates findings, exit 1 execution failure. If any step fails, do not use the copy. Failed copies may remain for investigation. No automatic repair or promotion. Set DB_PATH to new file in shell then run npm start to rehearse. Reissue portal grants after review. Never bootstrap copy again. Rollback: stop RC, restart previous installation against untouched original (rehearsal writes are not transferred).

## Open release blockers
- Browser smoke, visual review desktop/tablet/mobile, keyboard/accessibility actual behavior.
- Windows setup/upgrade/restore rehearsal, real hardware printer/scanner.
- End-to-end operator/customer pilot UAT, load and independent security review; endpoint-specific permissions audit.
- Immutable accounting ledger, opening balances and period close; formal bank matching, payroll statutory rules, compensation accounting, scope acceptance for remaining parity items. Source checks are partial only.
- Public deployment architecture/TLS/monitoring, external integration transports and encrypted/offsite backups.

Manual gate requires documented acceptance; automated evidence alone cannot authorize release.
