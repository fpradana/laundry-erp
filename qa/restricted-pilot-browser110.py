"""Actual synthetic cashier → operator → owner workflow."""
import os, socket, subprocess, tempfile, time, urllib.request, uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
out=root/"uat-results"/"restricted-pilot-browser110"
out.mkdir(parents=True,exist_ok=False)
with tempfile.TemporaryDirectory() as temp:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1",0));port=sock.getsockname()[1]
    url=f"http://127.0.0.1:{port}"
    env=dict(os.environ,DB_PATH=str(Path(temp)/"qa.sqlite"),PORT=str(port),ERP_USERNAME="qa-owner",ERP_PASSWORD="SyntheticPassword-QA123",ERP_BUSINESS="Synthetic restricted pilot")
    subprocess.run(["node","server/bootstrap.cjs"],cwd=root,env=env,check=True,stdout=subprocess.DEVNULL)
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
            import json
            scope=json.loads((root/"tools/acceptance-scope.json").read_text())
            desired={f for g in scope["groups"] if g["classification"]=="core" for f in g["features"]}|{"accounting","enterprise_dashboard"}
            pending=[x["feature"] for x in me["features"] if x["enabled"] and x["feature"] not in desired]
            while pending:
                rejected=[]
                for f in pending:
                    r=owner.request.post(url+"/api/admin/features",data={"feature":f,"enabled":False},headers={"X-CSRF-Token":me["user"]["csrf"],"Idempotency-Key":str(uuid.uuid4())})
                    if not r.ok:
                        assert r.status in (400,409),(f,r.status,r.text())
                        rejected.append(f)
                assert len(rejected)<len(pending),rejected
                pending=rejected
            for f in desired:
                if not next(x["enabled"] for x in get("me")["features"] if x["feature"]==f):
                    post("admin/features",{"feature":f,"enabled":True})
            assert {x["feature"] for x in get("me")["features"] if x["enabled"]}==desired
            assert len(desired)==18
            post("services",{"name":"Synthetic wash","price":9000,"unit":"kg"})
            post("customers",{"name":"Synthetic customer","outlet":outlet})
            owner.reload()
            expect(owner.get_by_role("heading",name="Ringkasan outlet",exact=True)).to_be_visible()
            for route in ("portal-grants","portal-bookings","portal-notifications","delivery","inventory","purchase","events","network"):
                expect(owner.locator(f"[data-route={route}]")).to_have_count(0)
            for route in ("orders","production-board","reports","enterprise-dashboard"):
                expect(owner.locator(f"[data-route={route}]")).to_have_count(1)
            print("PASS restricted profile retains 18 features, excluded navigation absent",flush=True)



            password="SyntheticStaffQA123"
            for username,role in (("qa-core-cashier","Kasir"),("qa-core-operator","Operator")):
                post("admin/users",{"username":username,"name":role+" synthetic","role":role,"outlets":[outlet],"password":password})
            baseline=get("finance/reports?outlet="+outlet)["income"]
            cashier=login("qa-core-cashier",password)
            cashier.locator("[data-route=orders]").click()
            expect(cashier.get_by_role("heading",name="Pesanan & kasir",exact=True)).to_be_visible()
            before={o["id"] for o in get("orders")}
            cashier.locator("#add").click()
            form=cashier.locator("dialog[open]")
            form.locator("[name=customer]").select_option(index=0)
            form.locator("[name=due]").fill((datetime.now()+timedelta(days=2)).strftime("%Y-%m-%dT%H:%M"))
            form.locator("[name=qty]").fill("2")
            form.locator("[name=notes]").fill("Synthetic restricted RC110 role workflow")
            form.locator("button.primary").click()
            expect(form).to_have_count(0)
            created=[o for o in get("orders") if o["id"] not in before]
            assert len(created)==1
            expect(cashier.locator("#content[aria-busy=false]")).to_be_visible()
            order=created[0];oid=order["id"];receipt=order["receipt"];total=order["total"]
            assert total>1 and order["outlet"]==outlet and order["paid"]==0
            def state(): return get("orders/"+oid)
            def cash_action(action,amount=None):
                cashier.locator("#q75").fill(receipt)
                row=cashier.locator("#order-results tbody tr").filter(has_text=receipt)
                row.locator("details summary").click()
                row.locator(f'[data-act={action}]').click()
                f=cashier.locator("dialog[open]")
                if amount is not None: f.locator("[name=amount]").fill(str(amount))
                f.locator("button.primary").click()
                expect(f).to_have_count(0)
                expect(cashier.locator("#content[aria-busy=false]")).to_be_visible()
            cash_action("pay",1)
            assert state()["paid"]==1
            cashier.screenshot(path=str(out/"cashier-partial.png"),full_page=False)
            operator=login("qa-core-operator",password)
            operator.locator("[data-route=production-board]").click()
            expect(operator.get_by_role("heading",name="Antrean produksi",exact=True)).to_be_visible()
            operator.locator("#q75").fill(receipt)
            def card(stage): return operator.locator(f'[data-stage104="{stage}"] .job-card').filter(has_text=receipt)
            def advance(source,target):
                card(source).locator("[data-act=advance]").click()
                operator.locator("dialog[open] button.primary").click()
                expect(operator.locator("dialog[open]")).to_have_count(0)
                expect(card(target)).to_be_visible()
                assert state()["stage"]==target
            for source,target in (("Diterima","Cuci"),("Cuci","Kering"),("Kering","Setrika"),("Setrika","QC")): advance(source,target)
            card("QC").locator("[data-act=qc]").click()
            operator.locator("dialog [name=note]").fill("Synthetic rewash")
            operator.locator("dialog button.primary").click()
            expect(operator.locator("dialog[open]")).to_have_count(0)
            expect(card("Cuci")).to_be_visible()
            assert state()["stage"]=="Cuci"
            for source,target in (("Cuci","Kering"),("Kering","Setrika"),("Setrika","QC")): advance(source,target)
            card("QC").locator("[data-act=qc]").click()
            for i in range(4): operator.locator(f"dialog [name=qc{i}]").check()
            operator.locator("dialog button.primary").click()
            expect(operator.locator("dialog[open]")).to_have_count(0)
            expect(card("Siap diambil")).to_be_visible()
            card("Siap diambil").locator("[data-act=advance]").click()
            operator.locator("dialog button.primary").click()
            expect(operator.locator("dialog .error")).not_to_have_text("")
            assert state()["stage"]=="Siap diambil" and state()["paid"]==1
            operator.screenshot(path=str(out/"operator-unpaid-denial.png"),full_page=False)
            operator.locator("dialog #close").click()
            # Refresh cashier's independent session after operator updates.
            cashier.reload()
            expect(cashier.get_by_role("heading",name="Pesanan & kasir",exact=True)).to_be_visible()
            cash_action("pay")
            assert state()["paid"]==total
            operator.locator("#production-refresh104").click()
            expect(card("Siap diambil")).to_be_visible()
            card("Siap diambil").locator("[data-act=advance]").click()
            operator.locator("dialog button.primary").click()
            expect(operator.locator("dialog[open]")).to_have_count(0)
            expect(operator.locator("#content[aria-busy=false]")).to_be_visible()
            assert state()["stage"]=="Selesai" and state()["paid"]==total
            operator.locator("#stage75").select_option("Selesai")
            expect(card("Selesai")).to_be_visible()
            expect(card("Selesai").locator("[data-act=advance]")).to_have_count(0)
            operator.screenshot(path=str(out/"operator-completed.png"),full_page=False)
            assert get("finance/reports?outlet="+outlet)["income"]==baseline+total
            events=[x for x in get("outbox") if x["topic"]=="order.stage_changed" and __import__("json").loads(x["payload"]).get("id")==oid and __import__("json").loads(x["payload"]).get("stage")=="Selesai"]
            assert len(events)==1
            owner.locator("[data-route=reports]").click()
            expect(owner.locator(".finance33")).to_be_visible()
            owner.locator("#finance-out").select_option(outlet)
            expect(owner.locator(".finance33-title p")).to_contain_text(me["outlets"][0]["name"])
            expected_amount=owner.evaluate("(n)=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n)",baseline+total)
            expect(owner.locator(".finance33-income strong")).to_have_text(expected_amount)
            owner.screenshot(path=str(out/"owner-reconciled.png"),full_page=False)
            assert not errors,errors
            print("PASS cashier creation/partial complete payment; operator stage/QC rewash/denied then paid handover; owner exact scoped report",flush=True)
            browser.close()
    finally:
        process.terminate()
        try: process.wait(timeout=10)
        except subprocess.TimeoutExpired: process.kill();process.wait()
