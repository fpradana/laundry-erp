# Local UAT kit v0.95

Requirements: Node.js >=22.13 with node:sqlite. Extract into a new directory. No paid services or production credentials required for automated QA.

1. `node tools/uat.cjs` or double-click `RUN_UAT.cmd`. Each test script runs independently; logs and summary.json are stored under `uat-results/<run-id>/`. Exit code 1 indicates at least one requested check failed. Browser status is NOT_RUN unless requested. This is regression automation, not business acceptance.
2. Optional browser setup: install Python, `python -m pip install playwright`, `python -m playwright install chromium`. Run `node tools/uat.cjs --browser` or `RUN_UAT.cmd --browser` in a terminal. `PYTHON_PATH` and `CHROMIUM_PATH` can point to installed executables. Browser smoke uses a temporary synthetic DB and local port 18748; ensure this port is free before running. Screenshots go to qa-screenshots-v095 and are copied to run results. Browser failure is not a pass. Clear old screenshots before a fresh visual run.
3. Manual business UAT on a separate synthetic workspace: activate the three optional modules in Administrasi; create owner, cashier, operator and finance account; check route refresh, mobile/touch, empty/error/loading states, order from intake to delivery, claims, journal reversal and snapshot, permission matrix, backup and restore, upgrade of a database copy. Verify receipt and label printer and scanner physically. Check actual bank and stock reconciliation with known synthetic totals. Record expected vs actual and screenshots.
4. Do not expose the loopback development server or import real data until security, visual, Windows, hardware and business UAT are complete. No production deployment performed.

Current evidence: QA-v095.txt (22 suite statuses), uat-results/<run-id> (individual logs), QA-browser-v095.txt (blocked navigation). Browser attempt used Chromium installed in the environment. Static demo preserved.
