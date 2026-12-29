# RC101 — 1.0.0-rc.101
- CP05: compact mobile cashier metrics and two-column filter layout; touch controls remain full-size. Scope styling to POS only; do not modify shared dashboard/production layouts or data.
- Responsive validation at 360, 390, 768 and 1440 CSS pixels, query/reset/focus checks and synthetic screenshots added to CI. Actual RC101 browser results pending until the source-bound CI completes.
- CP06 packaging pipeline verifies archive integrity and manifest of extracted source candidate; no release promotion.
- All core application data, routes, permissions, money rules and schema unchanged. Fresh local 75/75 plus both independent rehearsal suites 6/6 and 4/4 passed. Browser not locally run due incomplete executable.
