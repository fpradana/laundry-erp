# Fresh & Fabric — RC109 local candidate (synthetic only)
Version 1.0.0-rc.109, derived from verified RC108 local archive (1,250 manifest entries). No upstream commit, deployment, real data or release approval.

## Changes
- Serialize tracked keyed order mutations within one tab while hashing, checking prior status and submitting. Capture tenant/actor/CSRF and revalidate before persistence and network send.
- A committed-status reconciliation locks the current modal against repeated submission; explicit close refreshes the workspace.
- Status lookup requires exactly one valid key, returns only a boolean scoped to authenticated tenant and actor.
- Login and workspace version branding aligned. No schema, accounting policy or feature-scope changes.
- Existing sessionStorage recovery remains tab-scoped. Closing a tab, separate tabs, browser storage failure, stale payload and non-core/unkeyed mutations are not automatically reconciled. Use operational reconciliation before a new transaction. Browser smoke and exact reload scenario require a functioning Chromium runner.

## Evidence
See `docs/engineering/evidence/RC109/` for source-bound UAT, additional suite logs and browser-launch failure. See `ACCEPTANCE-v209.json` for the current automated assessment and outstanding independent gates. Existing RC107/108 evidence is historical only. No CSS changes: sticky footer visual acceptance deferred until a working browser. No automatic approval or real-data authorization.

Use the existing runbook and approved synthetic accounts, not an existing live DB. Source archive is not an installer.
