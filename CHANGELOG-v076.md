# v0.76 — Fresh & Fabric identity

Visual-only checkpoint from v0.75. Laundry ERP is an independent product rather than a theme of VALORA/TAVORA.

- Blue primary (#2457D6), white navigation, cool canvas, midnight-blue ink; lavender, water blue and linen accents.
- New washer mark, original inline SVG washer/towel illustration, domain-specific navigation icons, semantic metric icons.
- Production Kanban and order list show distinct stage colors, labels and icons. Green reserved for completed/ready states and connected indicator; amber/red for warnings/errors.
- Shared typography, input focus, controls, cards, tables, POS totals, print treatment, login and customer portal updated. Mobile styles retained; illustration scales on narrow screens.
- Existing server and static-demo directories byte-identical to v0.75. No schema, API or workflow changes; no external visual assets or paid dependencies. Legacy demo intentionally remains the older design.
- Entire npm test suite exited 0; 5 additional pure UI tests, 426 total inherited/new scenarios (not browser tests). Browser navigation failed with ERR_BLOCKED_BY_ADMINISTRATOR. Visual, responsive, accessibility and hardware QA still pending.
- Roadmap: advanced table controls/drawers, motion, responsive refinement and finance workspace remain for following checkpoints. The redesign is not a design freeze.
