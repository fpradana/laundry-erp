"""Actual synthetic lost-response replay and transaction feedback."""
import os, socket, subprocess, tempfile, time, urllib.request, uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
out=root/"uat-results"/"transaction-feedback107"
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



            password="SyntheticStaffQA123"
            for username,role in (("qa-retry-cashier","Kasir"),("qa-retry-operator","Operator")):
                post("admin/users",{"username":username,"name":role+" synthetic","role":role,"outlets":[outlet],"password":password})
            cashier=login("qa-retry-cashier",password)
            cashier.locator("[data-route=orders]").click()
            expect(cashier.get_by_role("heading",name="Pesanan & kasir",exact=True)).to_be_visible()
            before={o["id"] for o in get("orders")}
            calls=[]
            def lose_first_response(route):
                if route.request.method!="POST":
                    route.continue_();return
                calls.append((route.request.headers["idempotency-key"],route.request.post_data))
                if len(calls)==1:
                    confirmed=route.fetch()
                    assert confirmed.ok,confirmed.text()
                    route.abort("failed")
                else: route.continue_()
            endpoint="**/api/orders"
            cashier.route(endpoint,lose_first_response)
            cashier.locator("#add").click()
            form=cashier.locator("dialog[open]")
            form.locator("[name=customer]").select_option(index=0)
            form.locator("[name=due]").fill((datetime.now()+timedelta(days=2)).strftime("%Y-%m-%dT%H:%M"))
            form.locator("[name=qty]").fill("2")
            form.locator("[name=notes]").fill("Synthetic lost response RC107")
            form.locator("button.primary").click()
            expect(form.locator(".error")).to_contain_text("Hasil transaksi belum pasti")
            expect(cashier.locator("#toast80")).to_have_count(0)
            created=[o for o in get("orders") if o["id"] not in before]
            assert len(created)==1
            order=created[0];oid=order["id"];receipt=order["receipt"]
            form.locator("[name=qty]").fill("3");form.locator("button.primary").click()
            expect(form.locator(".error")).to_contain_text("Kembalikan isian")
            assert len(calls)==1
            cashier.screenshot(path=str(out/"changed-retry-blocked.png"),full_page=False)
            form.locator("[name=qty]").fill("2");form.locator("button.primary").click()
            expect(form).to_have_count(0)
            expect(cashier.locator("#content[aria-busy=false]")).to_be_visible()
            expect(cashier.locator("#toast80")).to_contain_text("tersimpan")
            assert len(calls)==2 and calls[0]==calls[1]
            assert len([o for o in get("orders") if o["id"] not in before])==1
            cashier.unroute(endpoint,lose_first_response)
            print("PASS lost create response, changed payload blocked, exact replay creates one durable order",flush=True)
            calls.clear();endpoint="**/api/orders/"+oid+"/pay"
            cashier.route(endpoint,lose_first_response)
            cashier.locator("#q75").fill(receipt)
            row=cashier.locator("#order-results tbody tr").filter(has_text=receipt)
            row.locator("details summary").click();row.locator("[data-act=pay]").click()
            form=cashier.locator("dialog[open]");expect(cashier.locator("#toast80")).to_have_count(0)
            form.locator("[name=amount]").fill("1");form.locator("button.primary").click()
            expect(form.locator(".error")).to_contain_text("Hasil transaksi belum pasti")
            assert get("orders/"+oid)["paid"]==1
            form.locator("button.primary").click()
            expect(form).to_have_count(0);expect(cashier.locator("#content[aria-busy=false]")).to_be_visible()
            assert len(calls)==2 and calls[0]==calls[1] and get("orders/"+oid)["paid"]==1
            cashier.unroute(endpoint,lose_first_response)
            print("PASS lost payment response, exact replay, same key and one payment",flush=True)
            # Prepare QC via owner-authorized synthetic fixture; actual operator performs QC and unpaid handover UI.
            for stage in ("Cuci","Kering","Setrika","QC"):
                current=get("orders/"+oid)
                assert post("orders/"+oid+"/advance",{"version":current["version"]})["stage"]==stage
            operator=login("qa-retry-operator",password)
            operator.locator("[data-route=production-board]").click()
            expect(operator.get_by_role("heading",name="Antrean produksi",exact=True)).to_be_visible()
            operator.set_viewport_size({"width":390,"height":844})
            operator.locator("#q75").fill(receipt)
            operator.locator("#stage75").select_option("QC")
            operator.locator('[data-act=qc][data-id="'+oid+'"]').click()
            for i in range(4): operator.locator(f"dialog [name=qc{i}]").check()
            operator.locator("dialog button.primary").click()
            expect(operator.locator("dialog[open]")).to_have_count(0)
            expect(operator.locator("#content[aria-busy=false]")).to_be_visible()
            expect(operator.locator("#toast80")).to_contain_text("tersimpan")
            operator.locator("#stage75").select_option("Siap diambil")
            operator.locator('[data-act=advance][data-id="'+oid+'"]').click()
            expect(operator.get_by_role("heading",name="Serah terima pesanan",exact=True)).to_be_visible()
            expect(operator.locator("#toast80")).to_have_count(0)
            operator.locator("dialog button.primary").click()
            expect(operator.locator("dialog .error")).to_contain_text("Lunasi pesanan")
            expect(operator.locator("#toast80")).to_have_count(0)
            assert get("orders/"+oid)["stage"]=="Siap diambil"
            assert operator.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            operator.screenshot(path=str(out/"unpaid-no-stale-success.png"),full_page=False)
            assert not errors,errors
            print("PASS mobile handover denial, clear feedback, no stale success toast",flush=True)
            browser.close()
    finally:
        process.terminate()
        try: process.wait(timeout=10)
        except subprocess.TimeoutExpired: process.kill();process.wait()
