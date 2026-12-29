# RC6 local testing guide
Internal candidate only. Use synthetic data. Extract into a new directory, keep RC1. Node >=22.13 with node:sqlite. Windows RC1 test passed with Node 26.14.0, but RC6 still needs Windows verification. Use existing Python Playwright and Chromium installation.

PowerShell: ` .\RUN_UAT.cmd --browser ` (without surrounding spaces). Runner creates a temporary populated database and captures screenshots in `uat-results/<run>/screenshots`; it never connects to your operational database. ZIP the latest run directory and send for review. UAT alone does not approve release. `node tools/release-gate.cjs "uat-results/<run>/summary.json"` verifies technical evidence completeness.

Optional standalone demo (no setup/bootstrap):
```powershell
node tools/demo-seed.cjs demo-rc6.sqlite
$env:DB_PATH = (Resolve-Path .\demo-rc6.sqlite).Path
npm start
```
Open localhost:8080. Demo credentials qa-owner / SyntheticPassword-QA123. These are public test credentials; never expose this workspace on the internet. The generator refuses existing files. If generation fails, partial fixture may remain; choose a new filename. After stopping the server, clear the environment variable with `Remove-Item Env:DB_PATH`. Do not use demo as a real workspace.

Existing data: stop old server for cutover, preserve verified backups, `node tools/upgrade-copy.cjs SOURCE NEW_COPY`, review copy and run integrity checks before any manual promotion. No overwrite. See historical RELEASE-v100.md for detailed steps.

Remaining: immutable live posting/period close, archive correction policies, compensation accounting, further operational and marketing parity, populated visual review, security/load/pilot/hardware tests. Browser blocked here; use evidence from RC6 rather than RC1 for acceptance.
