# RC58 — internal development checkpoint

Use Node >=22.13, extract to a fresh directory. No cloud required. Do not use real business data. RC54 recovery and install directions remain applicable. Source verification checks integrity, not authenticity; no automatic database promotion.

## Local diagnostic (optional, not required now)
PowerShell from the extracted directory:

    .\CHECK_LOCAL.cmd --manifest
    .\CHECK_LOCAL.cmd --db data\laundry.sqlite

Or directly: `node tools/preflight.cjs --manifest` and `node tools/preflight.cjs --db data/laundry.sqlite`. Options may be combined. Exit 0 = requested checks passed, 2 = missing DB, 1 = error/checksum mismatch. The manifest checks listed files, not unexpected extra files. Do not change or delete source files before verifying the package; the manifest is not signed. DB verification is structural only, not financial or migration approval. If an old schema is reported, follow upgrade-copy procedure rather than modifying the original.

## QA
`node tools/uat.cjs` runs 55 non-browser suites. `RUN_UAT.cmd --browser` or `node tools/uat.cjs --browser` adds RC58 browser suite; Python Playwright and Chromium required. Browser selectors remain unverified until actual execution. No manual QA requested for this checkpoint.

## Limitations
Visual consistency and accessibility changes are targeted, not pixel-perfect or WCAG certified. No new schema or static demo changes. Windows install wrapper and hardware, production security, accounting acceptance, comprehensive browser QA and pilot readiness remain open. Release not approved.
