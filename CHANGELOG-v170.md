# RC69–RC70 — defect closure and acceptance handover

Baseline RC68. Provisional feature freeze; no new runtime business features or schema change. Fresh & Fabric remains unchanged apart from version labels.

- RC69: release summary evaluation fails closed on extra, malformed or duplicate step records. QA evidence inventory includes run-specific PNG screenshots with byte count and SHA-256; rejects invalid signature, symlink, unexpected file, screenshots from a skipped browser, or browser PASS with no screenshot. PNG signature is not proof of visual correctness; summary-only gate is not signed evidence.
- RC70: new `qa-handover` CLI copies only indexed summary, logs and screenshots into a new directory, checks their digests, rejects stale version/source and overwrites, and writes acceptance assessment and pending template. It excludes unrelated files by design; logs/screenshots still require privacy review. `--handover` integrates collection into UAT, even after requested tests fail when evidence is collectable. `RUN_PILOT_QA.cmd` checks manifest then runs browser and non-browser QA with handover. Windows wrapper not executed here.
- Actual Linux UAT: 62/62 non-browser suites, source fingerprints matched, handover created. Browser NOT_RUN (previous RC60 environment blocked Chromium). Release remains blocked.
