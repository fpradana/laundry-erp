# RC68 — Acceptance delta

RC60 provisional scope inventory (48 features) remains unchanged. No runtime scope enforcement or permission changes. All seven human acceptance categories remain pending.

| Domain | RC68 evidence | Remaining |
|---|---|---|
| UX / navigation | Stale session and error tests using VM stubs | Browser navigation races, child-module shared state, visual review |
| Accessibility | Independent field error IDs, preserved descriptions; unit tests | Keyboard and screen reader acceptance, mobile reflow, contrast review |
| Operations | Actual populated synthetic backup, same-schema upgrade-copy and verified restore on Linux; fault injection | Windows clean install, actual old-schema copy, peripheral and failure recovery rehearsal |
| QA | 61 suite logs with SHA-256 inventory, run-specific browser screenshot path | Execute browser suite; capture screenshots and manual checks; independent review |
| Financial/security/load | Existing RC64 regression retained | General corrections, independent financial/security assessment, representative sustained workload |

RC69 should prioritize defects found in actual combined QA; RC70 acceptance review must be driven by evidence rather than checkpoint numbering. Release blocked, synthetic data only.
