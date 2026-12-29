# Fresh & Fabric RC110 — scoped POS footer correction
Derived from RC109 (commit 26bb424597ae86703e8d59088cafea10948e9861, hosted run 52513378942, all four jobs successful). RC109 exact browser artifact 18141028848 SHA256 2bfadf3d206dd8f4935352bb8f263a99b079dc0f25640b697426983941f8b3b6 was inspected: cashier 390px and mobile unpaid handover displayed normally; actual reconciled long desktop POS dialog had partially clipped footer buttons. Functional browser test passed but did not assert geometry.

RC110 keeps the generic modal form contract and adds an inner body wrapper. Only POS dialogs use an internally scrolling body and a non-shrinking footer. No financial, permission, data or API behavior change. Version labels aligned. New browser assertion checks button rectangles and hit targets at 1440x900, 768x700, 390x844 and 360x640 after committed-response reconciliation.

RC110 evidence must be tied to the exact new candidate commit. Seven independent acceptance gates remain open; no release approval or real data authorization. No physical Windows/peripheral test yet. See hosted workflow and acceptance runbook.
