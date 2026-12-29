# RC54 — local synthetic-data checkpoint

Not approved for early access or production. Use Node >=22.13; start and setup as in RC50. No cloud required. Extract into a fresh directory. Do not replace a real database with a synthetic database or a restored file automatically.

## Optional automated QA
`node tools/uat.cjs` or Windows `RUN_UAT.cmd` runs 52 non-browser suites. Add `--browser` only when ready for the next combined browser QA, with Python Playwright Chromium installed. RC54 advanced UI paths are unexecuted and may require selector fixes.

## Verified restore rehearsal (current schema)
`node server/recovery.cjs restore-verified SOURCE.sqlite NEW_COPY.sqlite`

Destination must not exist. Sessions and portal grants in the copy are revoked. The returned report includes structural, business, source and posted-ledger checks. Exit 0 = audit checks passed, 2 = findings, 1 = operational error. Inspect the copy and results; do not promote automatically. Failed audit copies are retained for diagnosis. For older database schemas, use `node tools/upgrade-copy.cjs SOURCE.sqlite NEW_COPY.sqlite` instead. Ordinary backup/restore still available, but structural success alone is not business acceptance.

## Limitations
Two-process WAL test covers a small synthetic write fixture with active ledger; not multi-server deployment approval, not sustained load or crash recovery. Browser, Windows clean install, actual hardware, UX/accessibility, independent security/accounting review and pilot UAT remain open. RC50's scope restrictions remain unchanged.
