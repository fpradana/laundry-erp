"""Synthetic browser acceptance for bounded historical receivables navigation."""
import os, socket, subprocess, tempfile, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
out = root / "uat-results" / "receivables-responsive102"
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
    # Read-only report fixture: legacy positive-balance completed orders; never used for operational QA.
    subprocess.run(["node", "-e", '''
const {open,tx}=require('./server/db.cjs');
const db=open(process.env.DB_PATH);
const c=db.prepare("SELECT tenant,id,outlet FROM customers LIMIT 1").get();
tx(db,()=>{
  const add=db.prepare("INSERT INTO orders VALUES(?,?,?,?,?,?,?,?,?)");
  for(let i=0;i<65;i++)add.run(c.tenant,'legacy-ar-'+String(i).padStart(3,'0'),c.outlet,c.id,'Selesai',10000,'2025-01-01T00:00:00Z','2025-01-02T00:00:00Z',1);
});
db.close();
'''], cwd=root, env=env, check=True)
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
            page.locator("[data-route=receivables]").click()
            page.get_by_role("heading", name="Piutang usaha", exact=True).wait_for()
            form = page.locator("#ar-search")
            form.locator("input").fill("legacy-ar-")
            form.get_by_role("button", name="Cari", exact=True).click()
            status = page.locator(".table-footer80 [role=status]")
            rows = page.locator("[data-receivables-page] tbody tr")
            expect(status).to_have_text("Halaman 1 · 30 pesanan")
            assert rows.count() == 30
            assert rows.first.locator("td").first.inner_text() == "legacy-ar-064"
            assert page.locator("#ar-prev").is_disabled()
            page.locator("#ar-next").click()
            expect(status).to_have_text("Halaman 2 · 30 pesanan")
            assert rows.first.locator("td").first.inner_text() == "legacy-ar-034"
            page.locator("#ar-next").click()
            expect(status).to_have_text("Halaman 3 · 5 pesanan")
            assert page.locator("#ar-next").is_disabled()
            page.locator("#ar-prev").click()
            expect(status).to_have_text("Halaman 2 · 30 pesanan")
            page.locator("#ar-prev").click()
            expect(status).to_have_text("Halaman 1 · 30 pesanan")
            for width in (360, 390, 768, 1440):
                page.set_viewport_size({"width": width, "height": 900})
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), width
                page.locator("#ar-next").focus()
                assert page.locator("#ar-next").evaluate("(el)=>document.activeElement===el")
                page.screenshot(path=str(out / f"receivables-{width}.png"), full_page=False)
                print(f"PASS receivables viewport {width}px", flush=True)
            form.locator("input").fill("NO-SUCH-RECEIVABLE")
            form.get_by_role("button", name="Cari", exact=True).click()
            expect(status).to_have_text("Halaman 1 · 0 pesanan")
            assert page.locator("#ar-next").is_disabled()
            assert page.locator("#ar-prev").is_disabled()
            page.locator("#ar-refresh").click()
            page.locator("#ar-search input").wait_for()
            expect(page.locator("#ar-search input")).to_have_value("")
            assert not errors, errors
            browser.close()
    finally:
        process.terminate()
        process.wait(timeout=5)
