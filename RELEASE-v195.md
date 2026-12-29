# Laundry ERP v1.00 RC95 — internal synthetic validation candidate

This is a maintenance checkpoint from RC90, not an approved early access release. No schema or feature flag changes. Fresh & Fabric identity and provisional feature freeze retained.

- Extract into a new directory. Use Node.js 22.13+ (tested on Linux with Node 22.16.0).
- Windows local QA: `RUN_PILOT_QA.cmd` (unchanged launcher; Windows/browser verification outstanding).
- CLI preflight: `node tools/preflight.cjs --manifest`.
- Non-browser regression and handover: `node tools/uat.cjs --handover`.
- Browser-inclusive QA: `node tools/uat.cjs --browser --handover` after installing compatible Playwright Chromium.
- Review `UAT-SUMMARY-v195.json`, `QA-EVIDENCE-v195.json`, `RELEASE-GATE-v195.json` and `ACCEPTANCE-v195.json`. Browser and human acceptance are separate requirements; no use of real data until approved.

See CHANGELOG-v195.md and GAP-REGISTER-v195.md for decisions and limits. Existing operational data should never be overwritten by a test installation. Use synthetic data and a separate directory.
