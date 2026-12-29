# Local recovery and data checks

Run from project directory with Node.js 22.13+. Use an OS account authorized to access all tenant data. Paths below are examples; create a private `backups` directory outside public web roots first. Choose new filenames each time. Stop the application before restoring/switching the live DB. Do not overwrite/delete the original DB or its WAL files.

```cmd
mkdir backups
node server/recovery.cjs backup data/laundry.sqlite backups/laundry-001.sqlite
node server/recovery.cjs verify backups/laundry-001.sqlite
node server/check-data.cjs backups/laundry-001.sqlite
node server/recovery.cjs restore backups/laundry-001.sqlite data/laundry-restored.sqlite
node server/check-data.cjs data/laundry-restored.sqlite
```

Backup uses SQLite VACUUM INTO, not a raw copy of the main database file. Committed data is included even with WAL mode. Verify checks integrity, foreign keys and presence of required tables. Restore to a new file revokes staff sessions and portal access grants in the restored copy only. Password hashes are restored as of backup time; review account status and credentials. Existing business records and idempotency records are preserved. Restore does not replace the running database. After manually reviewing the restored database, select it for an isolated local test via CMD:

```cmd
set DB_PATH=data/laundry-restored.sqlite
START_LOCAL.cmd
```

Do not run this command against a live installation without first stopping the existing server and reviewing data loss since the snapshot. There is no automatic rollback or merge. Keep original database and backup separately. Protect backup files with filesystem permissions and encryption; never commit them to Git or upload them to a static demo.

`check-data` checks: stock ledger totals, payment balance, negative wallet, negative points, payroll net, batch costing total, duplicate active batch order, active batch capacity and supplier overpayment. Exit 0 means all nine checks passed, 2 means discrepancies, 1 means execution error. It reports up to 20 identifiers per rule, no names, and changes nothing. Additional checks and professional reconciliation are still required before relying on accounting reports.
