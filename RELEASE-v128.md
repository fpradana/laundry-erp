# RC28 internal release guide

Use Node >=22.13.0 and a separate directory/database. No new runtime dependency. Preserve RC24 and all existing backups. Synthetic data only. Do not use production data. Upgrade rehearsal: `node tools/upgrade-copy.cjs SOURCE NEW_COPY`; never overwrite source. Review result and verify both business and posted-ledger audits.

Enable `pos_adjustments` in feature management as owner. Split/merge requires editor access to adjustments, orders and payments, and read access to services. View history requires corresponding read permissions and outlet scope. Paid reprice additionally requires owner. Use order action menus and adjustment history; backend rejects incompatible orders even if a UI action is visible. Reasons and before/after snapshots retained. Feature off by default.

Run `npm test` or `node tools/uat.cjs` on synthetic data. Local browser QA is deferred at user request. For the later consolidated QA, run `./RUN_UAT.cmd --browser` in PowerShell; existing browser script does not cover every new RC28 action. Browser screenshots and Windows RC28 compatibility have not been validated. Technical gate BLOCKED; no production approval.
