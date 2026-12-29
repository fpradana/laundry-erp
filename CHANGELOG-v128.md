# RC25–RC28 — Advanced POS and regression

Baseline: RC24. Internal development only.

- RC25: optional `pos_adjustments` feature (default off on fresh install and upgrade). Split whole selected service lines to a new order and receipt, preserving historic prices, rounded amounts, customer, outlet, due date, priority and notes. Merge compatible unpaid orders into a survivor; cancel source receipt with zero payable total and retain source lines and audit history. Both require plain received orders, with no linked operational or commercial histories. No fractional-line split or payment allocation.
- RC26: owner-only reprice of received orders with recorded ordinary cash, bank transfer or manual QRIS payments. Uses current catalog, rejects total below existing payments and orders with unsupported commercial/operational links. No rewriting payments or posted payment journals. Revenue on eventual completion is tested with permanent ledger enabled. Refund or advanced promotion/credit adjustments remain separate workflows.
- RC27: scoped bulk order listing eliminates per-order detail preparation; six new lookup indexes. Test measured six calls to DatabaseSync.prepare before and after 300 additional synthetic orders. This is a query-count test, not a measured latency or load benchmark. The list is still unpaginated server-side.
- RC28: immutable adjustment history, scope and permission checks before idempotency replay, reservation guard on ordinary editing/repricing, UI integration, regression and additive upgrade. All 37 non-browser suites passed on Linux Node v22.16.0. Eight new HTTP scenarios and one upgrade scenario; cumulative 536 cases/scenarios (including legacy mocked DOM). Browser not run.

Schema: one new application table (`order_adjustments`); 76 tables, 48 feature keys. Fresh & Fabric and static demo unchanged. Release gate remains BLOCKED. No local QA requested at this checkpoint.
