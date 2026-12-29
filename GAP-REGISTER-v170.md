# RC70 — acceptance checkpoint

48 feature flags, 85 application tables, proposed RC60 scope unchanged (16 core, 28 conditional, 4 excluded). No real data or deployment approved.

| Gate | Evidence | Remaining |
|---|---|---|
| Automated non-browser | 62/62 suites, source-bound | Repeat on exact Windows package |
| Evidence integrity | Summary/log/screenshot inventory; handover CLI tests and actual non-browser handover | Review log/screenshot contents; unsigned evidence |
| Browser and UX | Existing expanded script | Actual browser smoke, desktop/mobile visual checks and accessibility |
| Operations | RC68 Linux rehearsal | Windows installation and upgrade/restore; peripherals if in scope |
| Security | RC64 transaction-bound permission regression | Independent review, role/outlet checks for approved scope |
| Finance | RC64 consistency audit and workload | Independent financial review; unsupported workflows excluded from pilot |
| Workload | RC64 file-based test, earlier read benchmark | Representative sustained workload |
| Pilot | Proposed feature scope only | Explicit scope approval and synthetic task acceptance |

No known new non-browser regression. Actual browser defects are unknown until executed. Do not count checkpoint number as release readiness. Next work should be evidence-driven: combined QA and defect closure rather than additional feature increments. All seven manual acceptance categories remain pending.
