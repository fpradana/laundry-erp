"""Synthetic owner/operator/cashier browser tasks and production board geometry."""
import os, socket, subprocess, tempfile, time, urllib.request, uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
out=root/"uat-results"/"production-responsive104"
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
            customer=next(c for c in get("customers") if c["outlet"]==outlet)["id"]
            service=get("services")[0]["id"]
            password="SyntheticStaffQA123"
            for name,role in (("qa-stage-operator","Operator"),("qa-stage-cashier","Kasir")):
                post("admin/users",{"username":name,"name":role+" synthetic","role":role,"outlets":[outlet],"password":password})
            created=[]
            for i in range(24):
                due=(datetime.now(timezone.utc)+timedelta(hours=50+i)).isoformat()
                created.append(post("orders",{"outlet":outlet,"customer":customer,"due":due,"items":[{"service":service,"qty":2}]}))
            owner.locator("[data-route=production-board]").click()
            expect(owner.get_by_role("heading",name="Antrean produksi",exact=True)).to_be_visible()
            expect(owner.locator(".production-overview104 .lane75")).to_have_count(6)
            lanes=owner.locator(".production-overview104 .lane75")
            board=owner.locator(".production-overview104").bounding_box()
            assert lanes.last.bounding_box()["x"]+lanes.last.bounding_box()["width"]<=board["x"]+board["width"]+2
            assert owner.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            owner.screenshot(path=str(out/"owner-board-1440.png"),full_page=False)
            owner.locator("#out75").select_option(outlet)
            owner.locator("#stage75").select_option("Diterima")
            expect(owner.locator(".production-focused104 .lane75")).to_have_count(1)
            expect(owner.locator(".production-focused104 .job-card")).to_have_count(20)
            owner.locator("#prod-next104").click()
            expect(owner.locator(".production-page104 span")).to_contain_text("21–")
            assert owner.locator(".production-focused104 .job-card").count()>0
            owner.locator("#prod-prev104").click()
            expect(owner.locator(".production-page104 span")).to_contain_text("1–20")
            owner.locator("#stage75").select_option("Selesai")
            expect(owner.locator("[data-stage104=Selesai]")).to_be_visible()
            expect(owner.locator("[data-act=advance]")).to_have_count(0)
            owner.locator("#reset75").click()
            expect(owner.locator(".production-overview104 .lane75")).to_have_count(6)
            owner.locator("[data-focus-stage104=Diterima]").click()
            expect(owner.locator("#stage75")).to_have_value("Diterima")
            expect(owner.locator(".production-focused104 .lane75")).to_have_count(1)
            print("PASS owner overview all six columns visible, focus, pagination and historical stage",flush=True)
            operator=login("qa-stage-operator",password)
            operator.locator("[data-route=production-board]").click()
            expect(operator.get_by_role("heading",name="Antrean produksi",exact=True)).to_be_visible()
            expect(operator.locator(".production-overview104 .lane75")).to_have_count(6)
            expect(operator.locator("#add")).to_have_count(0)
            expect(operator.locator("#out75 option")).to_have_count(2)
            operator.locator("#stage75").select_option("Diterima")
            expect(operator.locator(".production-focused104 .job-card")).to_have_count(20)
            for width in (360,390,768,1440):
                operator.set_viewport_size({"width":width,"height":900})
                assert operator.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),width
                box=operator.locator(".production-focused104").bounding_box()
                lane=operator.locator(".production-focused104 .lane75").bounding_box()
                assert abs(box["width"]-lane["width"])<=2,(width,box,lane)
                if width<=600:
                    assert operator.locator("[data-act=advance]").first.bounding_box()["height"]>=44
                    assert operator.locator("#order-results").bounding_box()["y"]<650
                operator.screenshot(path=str(out/f"operator-focus-{width}.png"),full_page=False)
            operator.set_viewport_size({"width":390,"height":900})
            operator.locator("[data-act=detail]").first.click()
            expect(operator.get_by_role("dialog")).to_be_visible()
            expect(operator.locator(".pos-summary")).to_have_count(0)
            operator.locator("#close-detail").click()
            operator.locator("#stage75").select_option("QC")
            expect(operator.locator("[data-stage104=QC]")).to_be_visible()
            qc=operator.locator("[data-act=qc]").first
            qc.wait_for()
            order_id=qc.get_attribute("data-id")
            qc.click()
            expect(operator.get_by_role("heading",name="Inspeksi kualitas",exact=True)).to_be_visible()
            operator.locator("[name=note]").fill("Synthetic rewash")
            operator.locator("dialog button.primary").click()
            expect(operator.locator("dialog[open]")).to_have_count(0)
            expect(operator.locator("[data-stage104=QC]")).to_be_visible()
            assert get("orders/"+order_id)["stage"]=="Cuci"
            operator.locator("#q75").fill("NO-SUCH-PRODUCTION104")
            expect(operator.locator(".empty-lane")).to_be_visible()
            expect(operator.locator("#production-count104")).to_contain_text("0 ditampilkan dari 0")
            print("PASS operator scope, financial redaction, mobile touch, QC rewash and empty state",flush=True)
            cashier=login("qa-stage-cashier",password)
            cashier.locator("[data-route=production-board]").click()
            expect(cashier.locator(".production-overview104 .lane75")).to_have_count(6)
            expect(cashier.locator("[data-act=advance]")).to_have_count(0)
            expect(cashier.locator("[data-act=qc]")).to_have_count(0)
            expect(cashier.locator("#add")).to_be_visible()
            cashier.locator("[data-act=detail]").first.click()
            expect(cashier.locator(".pos-summary")).to_be_visible()
            print("PASS cashier read-only production actions, authorized order creation and price visibility",flush=True)
            assert not errors,errors
            browser.close()
    finally:
        process.terminate();process.wait(timeout=5)
