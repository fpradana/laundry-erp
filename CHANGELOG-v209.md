# v209 / RC109
- Fix single-tab tracked retry race and session changes during asynchronous preflight.
- Prevent repeat submit from an already reconciled dialog; provide close-and-refresh action.
- Tighten status query parameter validation, preserve actor/tenant-only boolean response.
- Add HTTP scope, deterministic VM race/session and dialog tests plus real-browser reload test in CI.
- Retain existing seven human release gates, no production or demo changes.
