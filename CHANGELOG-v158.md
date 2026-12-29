# RC55–RC58 — workflow and local operational polish

- RC55: production plan list includes scoped reservation/assignment existence flags; no operator identities added. Locked rows explain the prerequisite to editing/removal. Date form validates order, finite dates, past start, duration and order deadline before submitting; server remains authoritative.
- RC56: consistent checkpoint labels on login/sidebar, clearer headings, tabular numeric tables, readable lock states and modal pending/error feedback. Common modal blocks duplicate submit and native Escape while saving, with explicit busy state and cancel disabled.
- RC57: mobile navigation focuses the active link when opened, Escape/overlay closes and returns focus; native dialog fallback accessible name, responsive controls, reduced-motion overrides. Browser smoke adds a mobile Escape/focus assertion. These are not a full accessibility or visual acceptance audit.
- RC58: read-only local preflight checks Node minimum and SQLite availability, optional SHA-256 manifest verification and optional structural DB validation; Windows CHECK_LOCAL.cmd wrapper. Missing database is reported without creation. No automatic restore or promotion.

No new schema, feature toggle or static demo change. No new financial business rules. Browser execution and Windows wrapper validation remain pending.
