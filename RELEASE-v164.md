# RC64 — Internal hardening candidate

Synthetic data only. Extract to fresh folder; Node.js >=22.13. Existing RC60 workflow applies (RELEASE-v160.md); use RC64 evidence and template, not prior approval. Package preflight: `node tools/preflight.cjs --manifest`.

Read-only operational audit: `node server/operational-audit.cjs PATH_TO_EXISTING_DB`. JSON reports count and up to 20 identifiers per rule; exit 0 clean, 2 findings, 1 execution failure. Use only on a supported current-schema file. For verified recovery: `node server/recovery.cjs restore-verified SOURCE NEW_FILE`; now includes operational audit. Destination must not exist; no automatic promotion or repair. Investigate findings with an authorized operator; protect report files containing internal identifiers.

For eventual combined QA: `node tools/uat.cjs --browser`, then `node tools/release-gate.cjs SUMMARY` and `node tools/acceptance.cjs SUMMARY`. Record human reviews using ACCEPTANCE-TEMPLATE-v164.json. No approval is implied by passing automated tests. No Windows or browser run performed for RC64; no real data or public deployment allowed.

Actual RC64 evidence: 58/58 non-browser suites pass, source fingerprints match; browser NOT_RUN (RC60 environment blocked browser before login). Disk-backed workload with 1,000 partially paid orders, 32 new payments, four concurrent requests, two processes: median 31.56 ms, p95 64.10 ms, maximum 81.18 ms; 1,032 posted journals and no source drift. This is a limited synthetic workload, not a production benchmark. First regression failed a hardcoded RC60 version-label assertion, corrected to derive the label from package.json; complete rerun passed.
