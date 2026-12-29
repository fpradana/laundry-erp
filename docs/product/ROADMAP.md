# Six-checkpoint release roadmap (29 Dec)
| CP | Deliverable | Exit evidence |
| --- | --- | --- |
| CP01 | Private baseline, shared skills, protected work branch, standard synthetic CI | Exact tree, verified manifest/skill hashes, baseline test report, CI definition |
| CP02 | Scope/PRD and risk freeze | Core acceptance mapping; explicit conditional/excluded scope; risk priorities |
| CP03 | Core operational validation and defect-driven fixes | Multi-role synthetic order-to-handover; negative cases; no regression |
| CP04 | Security & finance | Independent review, replay/stale/race, financial reconciliation, negative tenancy tests; no unsupported policy |
| CP05 | Responsive and premium UI | Browser gate plus visual and keyboard evidence, meaningful role usability improvements |
| CP06 | RC packaging and release assessment | Full automated and browser regression, verified package/upgrade and operational/human acceptance status |

No automatic production promotion. Release is driven by evidence rather than checkpoint number. Prioritize CP03 through CP05 defects; customer UAT, independent assessment and hardware must be explicitly NOT_RUN until completed. Demo conversion deferred until product stabilizes.
