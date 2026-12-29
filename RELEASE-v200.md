# RC100 — internal validation baseline

Extract into a new directory. Node.js >=22.13 required. Use synthetic data only. Do not replace the working database with an unaccepted upgrade or restore copy.

- `node tools/preflight.cjs --manifest` verifies the package inventory.
- `RUN_PILOT_QA.cmd` is the Windows launcher for combined QA and handover; Windows execution not verified here. Browser prerequisites are documented in the existing release guides.
- `node tools/uat.cjs --browser --handover` runs combined automated QA when browser support is installed. Review the resulting `uat-results/*-handover` logs and screenshots for sensitive content before sharing.
- Technical checks and human acceptance are separate. No automatic release approval. Refer to ACCEPTANCE-v200.json and GAP-REGISTER-v200.md.

The next meaningful milestone is actual browser and operational validation, not another arbitrary checkpoint count.
