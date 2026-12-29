# RC68 — Local synthetic validation only

Node >=22.13. Extract to a fresh folder. No real data or live deployment, no approval or automatic promotion. `node tools/preflight.cjs --manifest` checks package contents. Previous recovery and acceptance instructions apply, with current version/fingerprint.

Actual evidence: UAT-SUMMARY-v168.json; QA-v168.txt; QA-LOGS-v168/; QA-EVIDENCE-v168.json. `node tools/qa-evidence.cjs QA-LOGS-v168` recomputes the inventory from included actual logs. The index is not a signed record. 61/61 non-browser suites pass; source fingerprint matches; browser NOT_RUN. Windows and physical devices not tested. Upgrade rehearsal uses a synthetic current-schema database, not a true old-schema upgrade. Source-level/VM tests do not establish visual or accessibility compliance.

## Later combined QA (not required to receive this checkpoint)
1. Verify package manifest and extract separately from existing installation.
2. Run `RUN_UAT.cmd --browser` on Windows with supported Node, Python Playwright and Chromium installed. Uses synthetic fixtures; screenshot output under the new run directory.
3. Preserve the complete newly generated `uat-results/<run>` directory, including failures and screenshots; run `node tools/qa-evidence.cjs <run>` for log inventory. Do not combine logs/screenshots from separate runs.
4. Evaluate `node tools/release-gate.cjs <run>/summary.json` and `node tools/acceptance.cjs <run>/summary.json`. Review the seven categories in ACCEPTANCE-TEMPLATE-v168.json and collect genuine evidence. No automatic approval.
5. Record defects with route, role, outlet, expected/actual behavior, reproducibility, and screenshot or log. Use synthetic data only, never send real customer information or credentials.

Actual browser acceptance remains blocked (RC60 environment refused loopback; RC68 did not retry). The seven manual checks remain pending. Static demo unchanged. Fresh & Fabric retained.
