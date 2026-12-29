# RC33 internal release guide

Node >=22.13.0. Extract into a separate directory; retain RC28 and backups. Use synthetic data only. New tables are additive. For migration rehearsal run `node tools/upgrade-copy.cjs SOURCE NEW_COPY`, then validate the copy. Never overwrite the original.

Archive: open Arsip pesanan (orders viewer permission). Filter receipt/ID, outlet and stage; change page size 30/60/100. Read-only. Existing POS remains unchanged. Totals redacted without payment permission. Offset pages are not a stable snapshot across writes.

Operator: enable production_planning with dependencies; grant production_planning, orders, production and employees read permission, planning and production editor for changes. Create a future plan and employee in same outlet; assign, change or release in Penugasan operator. Release before editing/removing the plan. No shift enforcement. Campaigns: enable segments and campaigns; cancel draft with a reason as editor. Original draft remains visible, and cancellation is irreversible. No external sending.

Run `node tools/uat.cjs` for regression. Browser QA deferred at user's request; later use `./RUN_UAT.cmd --browser` (Playwright Chromium installed). New archive smoke and updated finance selector not yet executed. Not a production release.
