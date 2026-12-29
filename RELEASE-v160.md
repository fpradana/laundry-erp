# RC60 — Internal acceptance candidate (synthetic data only)

Node.js >=22.13, extract to a fresh directory. No automatic migration or promotion of operational databases. No early-access approval. RC58 local preflight and RC54 verified restore remain applicable.

## Evidence workflow (for later combined acceptance)
1. `node tools/preflight.cjs --manifest` verifies the listed package files.
2. `node tools/uat.cjs --browser` runs all automated suites and optional browser smoke in isolated synthetic DBs; Python Playwright and Chromium required. The actual RC60 attempt is documented in QA evidence.
3. `node tools/release-gate.cjs UAT_SUMMARY.json` evaluates technical results against current source fingerprint.
4. `node tools/acceptance.cjs UAT_SUMMARY.json` reports all missing human reviews. To record reviews, copy `ACCEPTANCE-TEMPLATE-v160.json` and refresh its version/fingerprint to match the actual QA run. Each check has status PENDING/FAIL/PASS, reviewer name, notes, and evidence array of `{ "path": "relative/file", "sha256": "64 lowercase hex characters" }`. Evidence paths relative to the separate evidence directory, no symlinks, absolute paths or parent traversal. Keep private records local. The template is blank, not actual acceptance evidence.
5. `node tools/acceptance.cjs UAT_SUMMARY.json MANUAL_RECORD.json EVIDENCE_DIRECTORY` verifies evidence presence and hashes. Exit 2 means blocked, 1 invalid input/error, 0 means evidence complete and requires a human decision. No automatic approval, signature authentication, verification of substantive review quality, or feature enforcement. The assessor always reports `releaseApproved:false` and `realDataAllowed:false`.

## Prioritized acceptance
- Browser/visual: POS from intake to completion, advance payment, adjustments, production/shift, loyalty, reconciliation, ledger, mobile navigation and direct URL behavior, errors and keyboard access; capture actual screenshots and console.
- Windows: clean installation, upgrade-copy of synthetic old DB, backup and verified restore, check printer/scanner if proposed scope includes them.
- Security: review direct API permission and field redaction, tenant/outlet, sessions, replay, external access restrictions; document remediation and independent review.
- Finance: independently check receipts, refunds, journal opening/reversal/closing, reconciliation, exceptions, recovery; exclude unsupported financial workflows explicitly.
- Workload: representative disk-backed synthetic history, concurrent reads/writes and recovery, measure p95/p99 and invariant failures.
- Pilot: operator performs approved task list only on synthetic data; record defects and explicitly accept scope/restrictions.

Freeze proposal and evidence register do not authorize live deployment. See GAP-REGISTER-v160.md. No user-side execution is required just to receive this development checkpoint.

RC60 actual results: 56/56 non-browser suites passed; system Chromium navigation to loopback was blocked by administrator policy in the test environment. Browser smoke failed before login. No real browser workflow or visual acceptance evidence was generated. See QA-v160.txt and ACCEPTANCE-v160.json.
