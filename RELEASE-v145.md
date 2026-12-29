# RC45 internal development guide

Node >=22.13.0. Extract to a new folder; use synthetic data and retain original database backups. `node tools/upgrade-copy.cjs SOURCE NEW_COPY` rehearses upgrade. `node tools/uat.cjs` runs non-browser suites; `node server/test-rc45-volume.cjs` reruns the isolated read-volume test. Browser runner remains RC39; no local manual QA requested at this checkpoint.

GET `/api/statement/redemption` (loyalty read permission) returns `{enabled,minPoints,maxPercent,version}`; POST same route (Owner, loyalty editor) accepts `{enabled,minPoints,maxPercent,expected}`. New order requests may supply `redemptionVersion` with positive `points`; stale version rejected. All requests with redemption are checked against current policy. Existing point rate stays Rp100, minimum defaults to 10, max percent defaults to 100, net total must remain positive. No retroactive changes. Release gate BLOCKED; no production approval.
