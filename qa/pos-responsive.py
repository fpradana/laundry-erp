"""Synthetic browser acceptance for cashier density at phone/tablet/desktop widths."""
import os, socket, subprocess, tempfile, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / "uat-results" / "pos-responsive101"
out.mkdir(parents=True, exist_ok=False)
with tempfile.TemporaryDirectory() as temp:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    url = f"http://127.0.0.1:{port}"
    env = dict(os.environ, DB_PATH=str(Path(temp) / "qa.sqlite"), PORT=str(port),
               ERP_USERNAME="qa-owner", ERP_PASSWORD="SyntheticPassword-QA123",
               ERP_BUSINESS="QA Laundry Studio")
    subprocess.run(["node", "tools/demo-seed.cjs", env["DB_PATH"]], cwd=root, env=env,
                   check=True, stdout=subprocess.DEVNULL)
    process = subprocess.Popen(["node", "server/server.cjs"], cwd=root, env=env,
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(60):
            try:
                urllib.request.urlopen(url + "/api/health", timeout=.5)
                break
            except OSError:
                time.sleep(.1)
        else:
            raise RuntimeError("Synthetic server unavailable")
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,
                                          headless=True, args=["--no-sandbox"])
            page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
            page.set_default_timeout(10000)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url)
            page.locator("[name=username]").fill("qa-owner")
            page.locator("[name=password]").fill("SyntheticPassword-QA123")
            page.get_by_role("button", name="Masuk", exact=True).click()
            page.get_by_role("heading", name="Ringkasan outlet", exact=True).wait_for()
            page.locator("[data-route=orders]").click()
            page.get_by_role("heading", name="Pesanan & kasir", exact=True).wait_for()
            for width in (360, 390, 768, 1440):
                page.set_viewport_size({"width": width, "height": 900})
                page.locator("#order-results tbody tr").first.wait_for()
                metrics = page.locator(".pos-metrics101 .metric")
                assert metrics.count() == 3
                boxes = [metrics.nth(i).bounding_box() for i in range(3)]
                assert all(box and box["width"] > 75 for box in boxes), (width, boxes)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), width
                if width <= 600:
                    assert max(box["y"] for box in boxes) - min(box["y"] for box in boxes) <= 2, boxes
                    assert max(box["height"] for box in boxes) <= 150, boxes
                    q, outlet, stage = [page.locator(s).bounding_box() for s in ("#q75", "#out75", "#stage75")]
                    assert q["width"] > outlet["width"] * 1.7, (q, outlet)
                    assert abs(outlet["y"] - stage["y"]) <= 2, (outlet, stage)
                    for selector in ("#q75", "#out75", "#stage75", "#reset75", "#add"):
                        assert page.locator(selector).bounding_box()["height"] >= 44, (width, selector)
                    assert page.locator("#order-results").bounding_box()["y"] < 680, width
                page.locator("#q75").fill("QA NO SUCH ORDER 101")
                page.locator("#order-results tbody .empty").wait_for()
                page.locator("#reset75").click()
                page.locator("#order-results tbody tr td b").first.wait_for()
                page.locator("#add").focus()
                assert page.locator("#add").evaluate("(el)=>document.activeElement===el")
                page.screenshot(path=str(out / f"pos-{width}.png"), full_page=False)
                print(f"PASS cashier viewport {width}px", flush=True)
            assert not errors, errors
            browser.close()
    finally:
        process.terminate()
        process.wait(timeout=5)
