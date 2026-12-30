# Fresh & Fabric RC111 — mobile navigation correction

Derived from RC110 runtime commit `d37a225041aebe3b22b20f15d6bdc84da1c3d06a` and review branch commit `c0490addbafbf62b777ff924b9a7ac8099e18117`.

CP46 found that selecting the already active route in the mobile navigation drawer left the overlay open and focus on the covered menu item. Reproduced for Owner, Kasir and Operator at 360 and 768 CSS pixels. RC111 reuses the existing drawer close and focus restoration behavior when the current route is selected. Navigation to another route and desktop collapse behavior retain their existing paths.

Runtime changes are scoped to navigation behavior and the candidate version labels. Database schema, authorization, financial logic and pilot scope are unchanged. The RC110 pilot on port 8080 remains available for founder review.

Source fingerprint `289b726ab4a7984f6890ecdfcb5b3d22d9f3331a6d4368ef9e86381cda30eb92`. This is a synthetic-only release candidate. Human acceptance and production authorization remain pending.
