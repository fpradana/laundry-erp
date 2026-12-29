# RC73 — defect-driven checkpoint

Provisional RC60 scope unchanged: 48 feature flags, 85 application tables. No real data approved.

| Domain | RC73 outcome | Remaining |
|---|---|---|
| Production | Batch finish guards and additional operational audit rules | Browser and physical workflow acceptance; automated repair intentionally absent |
| Recovery | Additional audit checks inherited by verified restore/upgrade-copy | Windows and representative backup/restore acceptance |
| Package | Source inventory coverage added to manifest preflight | No signed publisher attestation |
| Browser/UX | No redesign, labels updated | Current browser run and desktop/mobile visual acceptance |
| Security/finance/workload | Previous checks retained | Independent security and financial acceptance, sustained representative workload |
| Pilot | Proposed scope unchanged | All seven human acceptance categories pending |

RC70's combined QA remains the next high-value validation; run it on RC73 instead if testing this package. Do not promote to production based on automated checks alone.
