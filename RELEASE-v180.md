# RC80 — internal synthetic QA candidate

**BLOCKED: no early access approval.** Extract to a new directory and run `RUN_PILOT_QA.cmd` when ready for combined Windows QA. See RELEASE-v170.md for detailed procedure. Review the generated handover before sharing. Do not supply real customer data, credentials or operational databases.

The shared frontend now handles malformed server responses and ignores completion of detached modal forms. If a success response is invalid, check the actual transaction outcome before retrying. Backup/restore/upgrade-copy refuse destinations with pre-existing SQLite sidecars; choose a new destination, do not delete sidecars from a live database. No schema migration.

See CHANGELOG-v180.md, GAP-REGISTER-v180.md and the current source-bound QA evidence. Browser and manual acceptance remain outstanding.
