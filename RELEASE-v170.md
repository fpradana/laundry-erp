# RC70 — combined local QA handover

**Synthetic validation only. No early access/production approval.** Extract a fresh copy away from any existing installation. Keep business databases and credentials out of this workflow.

## One combined Windows run

1. Ensure Node.js >=22.13, Python with Playwright, and Playwright Chromium are available (if missing, `python -m pip install playwright` then `python -m playwright install chromium`). Internet may be needed for first installation; no paid cloud service required.
2. Double-click `RUN_PILOT_QA.cmd`. It runs read-only manifest verification and then all non-browser suites plus browser smoke using isolated synthetic fixtures. It prints the new run and handover paths; nonzero exit is not success. The wrapper has not been tested on Windows in this environment.
3. In `uat-results`, find the newest `*-handover` folder printed by the command. Review logs and screenshots for sensitive data, compress this folder, and share it for defect review. If handover failed, preserve the original run folder and terminal error, and review before sharing. Do not mix runs or include a database.
4. The automated result is not manual acceptance. Assess desktop/mobile usability, operational rehearsal, security, finance, workload and pilot scope with appropriate reviewers using the included pending acceptance template. Do not use real transactions yet.

Equivalent CLI: `node tools/preflight.cjs --manifest` then `node tools/uat.cjs --browser --handover`. Collect an existing current-source run with `node tools/qa-handover.cjs UAT_RUN_DIRECTORY NEW_DESTINATION_DIRECTORY`. Never overwrite an existing handover. If browser startup fails, its failure log remains eligible for collection; a browser PASS requires at least one valid PNG signature in the evidence inventory. Neither checksum nor PNG signature proves that a workflow or visual acceptance passed.

## Actual RC70 evidence

Linux non-browser 62/62; source fingerprint matched; handover creation passed. Browser not run, Windows wrapper not executed, human acceptance pending. Schema and static demo unchanged. Review `QA-v170.txt`, `QA-LOGS-v170/`, `QA-EVIDENCE-v170.json`, `UAT-SUMMARY-v170.json`, `RELEASE-GATE-v170.json`, and `ACCEPTANCE-v170.json`.
