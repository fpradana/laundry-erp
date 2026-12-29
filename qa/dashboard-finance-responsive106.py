"""Synthetic owner/role dashboard and report filters and responsive checks."""
import os, socket, subprocess, tempfile, time, urllib.request, uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
out=root/"uat-results"/"dashboard-finance-responsive106"
out.mkdir(parents=True,exist_ok=False)
with tempfile.TemporaryDirectory() as temp:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1",0));port=sock.getsockname()[1]
    url=f"http://127.0.0.1:{port}"
    env=dict(os.environ,DB_PATH=str(Path(temp)/"qa.sqlite"),PORT=str(port))
    subprocess.run(["node","tools/demo-seed.cjs",env["DB_PATH"]],cwd=root,env=env,check=True,stdout=subprocess.DEVNULL)
    process=subprocess.Popen(["node","server/server.cjs"],cwd=root,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try:
        for _ in range(60):
            try:
                urllib.request.urlopen(url+"/api/health",timeout=.5);break
            except OSError: time.sleep(.1)
        else: raise RuntimeError("Synthetic server unavailable")
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,headless=True,args=["--no-sandbox"])
            errors=[]
            def login(username,password):
                page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
                page.set_default_timeout(15000)
                page.on("pageerror",lambda error: errors.append(str(error)))
                page.goto(url)
                page.locator("[name=username]").fill(username)
                page.locator("[name=password]").fill(password)
                page.get_by_role("button",name="Masuk",exact=True).click()
                page.locator("#content").wait_for()
                return page
            owner=login("qa-owner","SyntheticPassword-QA123")
            expect(owner.get_by_role("heading",name="Ringkasan outlet",exact=True)).to_be_visible()
            def get(p):
                r=owner.request.get(url+"/api/"+p);assert r.ok,r.text();return r.json()
            me=get("me")
            def post(p,data):
                r=owner.request.post(url+"/api/"+p,data=data,headers={"X-CSRF-Token":me["user"]["csrf"],"Idempotency-Key":str(uuid.uuid4())})
                assert r.ok,(p,r.text());return r.json()
            outlet=me["outlets"][0]["id"]

            post("finance/journal",{"outlet":outlet,"description":"Scoped fixture","debit":"cash","credit":"capital","amount":12345})
            expect(owner.locator("[data-dash-stage]")).to_have_count(6)
            owner.locator("#dash-out").select_option(outlet)
            expect(owner.locator("#dashboard-data .metric").first).to_be_visible()
            expected=get("enterprise/dashboard-summary?outlet="+outlet)["totals"]
            expect(owner.locator(".dashboard-metrics105 .metric").first.locator("strong")).to_have_text(str(expected["orders"]))
            for width in (360,390,768,1440):
                owner.set_viewport_size({"width":width,"height":900})
                assert owner.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),width
                if width<=520:
                    assert owner.locator(".dashboard-stages106").bounding_box()["y"]<650,width
                    assert owner.locator("#dash-refresh").bounding_box()["height"]>=44
                    assert owner.locator(".stage-chip106").first.bounding_box()["height"]>=44
                owner.screenshot(path=str(out/f"dashboard-{width}.png"),full_page=False)
            owner.locator('[data-dash-stage="Diterima"]').click()
            expect(owner.locator("#out75")).to_have_value(outlet)
            expect(owner.locator("#stage75")).to_have_value("Diterima")
            owner.locator("[data-route=reports]").click()
            expect(owner.locator(".finance33")).to_be_visible()
            owner.locator("#finance-out").select_option(outlet)
            expected=get("finance/reports?outlet="+outlet)
            expect(owner.locator(".finance33-title p")).to_contain_text(me["outlets"][0]["name"])
            amount=owner.evaluate(r"(n)=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')",expected["equity"])
            expect(owner.locator(".finance33-equity strong")).to_contain_text(amount)
            expect(owner.locator(".finance-report105").get_by_text("Kewajiban",exact=True).first).to_be_visible()
            owner.locator("#finance-refresh").click()
            expect(owner.locator(".finance33-equity strong")).to_contain_text(amount)
            for width in (360,390,768,1440):
                owner.set_viewport_size({"width":width,"height":900})
                assert owner.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),width
                owner.screenshot(path=str(out/f"finance-{width}.png"),full_page=False)
            print("PASS dashboard outlet filter and stage drilldown; finance outlet totals, refresh, 4 viewports",flush=True)
            password="SyntheticStaffQA123"
            post("admin/users",{"username":"qa-dash-op","name":"Operator synthetic","role":"Operator","outlets":[outlet],"password":password})
            for feature,access in (("enterprise_dashboard","editor"),("payments","none"),("accounting","none")):
                post("admin/permissions",{"role":"Operator","feature":feature,"access":access})
            operator=login("qa-dash-op",password)
            if operator.locator("[data-route=enterprise-dashboard]").count():
                operator.locator("[data-route=enterprise-dashboard]").click()
            expect(operator.locator("[data-dash-stage]")).to_have_count(6)
            expect(operator.locator("#dash-out option")).to_have_count(2)
            expect(operator.get_by_text("Tagihan selesai (bruto)",exact=True)).to_have_count(0)
            expect(operator.locator("[data-route=reports]")).to_have_count(0)
            assert operator.request.get(url+"/api/finance/reports").status==403
            assert not errors,errors
            operator.screenshot(path=str(out/"operator-dashboard.png"),full_page=False)
            print("PASS dashboard role restriction and finance report denial",flush=True)
            browser.close()
    finally:
        process.terminate()
        try: process.wait(timeout=10)
        except subprocess.TimeoutExpired: process.kill();process.wait()
