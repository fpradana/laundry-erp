# Browser QA (optional, local machine)

The existing `qa-browser.py` can run with Python + Playwright and Chromium installed. On Windows, in a terminal in this folder:

```
python -m pip install playwright
python -m playwright install chromium
python qa-browser-v075.py
```

The test bootstraps a temporary isolated SQLite database, uses synthetic credentials, runs a local HTTP server, captures desktop and mobile screenshots in `qa-screenshots-v075`, and removes the temporary database when finished. No production data or cloud required. Browser dependencies are optional; not needed for `npm test`.

The browser test is supplied for local execution; this environment blocked navigation before login. A successful screenshot capture does not automatically establish design quality or accessibility compliance.
