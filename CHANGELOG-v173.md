# RC71–RC73 — defect-driven hardening

Baseline RC70; provisional feature freeze retained. No schema migration or new feature flag.

- RC71: `resources/batch-finish` revalidates machine readiness, outlet, capacity, active status, nonempty membership, stage, competing active batches/deliveries, kilogram lines and recalculated milli-kilogram load before updating any order. Existing transactional rollback remains in force.
- RC72: read-only operational audit adds active capacity, duplicate order membership across batches, active delivery duplicates, delivery outlet/stage and batch/delivery overlap. Existing unique active delivery index remains; duplicate detection is defense-in-depth. Existing verified restore and upgrade-copy consume this audit. No automatic data repair.
- RC73: manifest preflight requires every file in the source fingerprint inventory to be present in the current manifest, in addition to checksum verification. This detects omitted or extra executable source in that inventory, not arbitrary files or malicious replacement of the manifest. Version labels updated.
- Added two suites: three HTTP/operational fixture scenarios and one manifest completeness scenario. Direct SQL corruption is confined to disposable synthetic test databases.
