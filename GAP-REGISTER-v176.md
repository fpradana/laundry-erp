# RC76 — defect-driven checkpoint

Provisional RC60 scope unchanged (48 feature flags, 85 application tables). No real business data approved.

| Domain | Outcome | Remaining |
|---|---|---|
| Procurement | PO receipt totals/outlets and supplier-payment outlet checked before new writes; orphan receipt audit | Comprehensive procurement acceptance, historical remediation and independent accounting review |
| Inventory | Transfer identity, movement count, signed quantities and value validated before status change; additional read-only audit | Full stock chronology reconciliation and representative workload testing |
| Corporate invoices | Payment read/editor permission enforced in API; menu follows read permission; replay checked | Browser UI and complete permission matrix; credit profile remains separate access policy |
| Recovery | New operational checks inherited by Verified Restore and Upgrade Copy | Windows installation and business recovery acceptance |
| UX | Current labels and invoice navigation updated | Current browser run and visual/accessibility acceptance |
| Pilot | Scope unchanged, human acceptance pending | All seven human acceptance categories and explicit release decision |

Do not automatically repair inconsistent data or promote based only on automated QA. Use the combined QA runner on this checkpoint if conducting local validation.
