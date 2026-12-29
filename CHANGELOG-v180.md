# RC77–RC80 — interaction and recovery defect closure

Baseline RC76; no schema or scope change.
- RC77: API wrapper preserves HTTP status on malformed/non-JSON responses, avoids exposing raw HTML and rejects invalid success payloads with a message to verify transaction outcome before retrying. Shared modal ignores results when its form has been detached/replaced, preventing late responses from closing another dialog or refreshing a different workspace. Current login/sidebar labels updated.
- RC78: snapshot checks for existing SQLite WAL, SHM and rollback-journal sidecars at the destination before creating a new file. Verification explicitly rejects non-file paths. Existing sidecars are not deleted. Backup, restore and upgrade-copy inherit the guard. Use a separate directory without concurrent external writers; this is not a filesystem race-proof sandbox.
- RC79: two automated suites with five scenario groups (malformed HTTP, stale dialog completion/error, valid dialog flow, sidecar rejection, and missing/non-file verification plus clean backup).
- RC80: consolidate scope and evidence; synthetic-only acceptance remains blocked until browser and human validation. No new feature flags. Static demo unchanged.
