"""Actual synthetic lost-response replay and transaction feedback."""
import os, socket, subprocess, tempfile, time, urllib.request, uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
out=root/"uat-results"/"transaction-reload110"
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
            form.locator("[name=notes]").fill("Synthetic lost response RC110")
            form.locator("button.primary").click()
            expect(form.locator(".error")).to_contain_text("Hasil transaksi belum pasti")
            expect(cashier.locator("#toast80")).to_have_count(0)
            created=[o for o in get("orders") if o["id"] not in before]
            assert len(created)==1
            order=created[0];oid=order["id"];receipt=order["receipt"]

            # Reload in the same tab with a committed response deliberately lost.
            cashier.reload()
            cashier.locator("#content").wait_for()
            cashier.locator("[data-route=orders]").click()
            expect(cashier.get_by_role("heading",name="Pesanan & kasir",exact=True)).to_be_visible()
            cashier.locator("#add").click()
            form=cashier.locator("dialog[open]")
            form.locator("[name=customer]").select_option(index=0)
            form.locator("[name=due]").fill((datetime.now()+timedelta(days=2)).strftime("%Y-%m-%dT%H:%M"))
            form.locator("[name=qty]").fill("2")
            form.locator("button.primary").click()
            expect(form.locator(".error")).to_contain_text("sudah tercatat")
            expect(form.locator("button.primary")).to_be_disabled()
            assert len(calls)==1
            assert len([o for o in get("orders") if o["id"] not in before])==1
            # Bounding rectangles and hit tests, without scrolling the button into view.
            for width,height in ((1440,900),(768,700),(390,844),(360,640)):
                cashier.set_viewport_size({"width":width,"height":height})
                geometry=form.evaluate("""d => {
                  const frame=d.getBoundingClientRect(),body=d.querySelector('.modalbody110');
                  return {bodyOverflow:body.scrollHeight>body.clientHeight, ok:[...d.querySelectorAll('.modalfoot button')].every(b=>{
                    const r=b.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
                    return r.height>=40 && r.top>=frame.top && r.bottom<=frame.bottom && r.bottom<=innerHeight &&
                      r.left>=frame.left && r.right<=frame.right && r.right<=innerWidth &&
                      (b===document.elementFromPoint(x,y)||b.contains(document.elementFromPoint(x,y)));
                  })};
                }""")
                assert geometry["ok"],(width,height,geometry)
                if width<=390: assert geometry["bodyOverflow"],(width,height,geometry)
                cashier.screenshot(path=str(out/f"reconciled-dialog-{width}.png"),full_page=False)
                print(f"PASS POS footer fully visible and hit-testable at {width}x{height}",flush=True)
            cashier.set_viewport_size({"width":1440,"height":900})
            form.get_by_role("button",name="Tutup & muat ulang").click()
            expect(form).to_have_count(0)
            expect(cashier.locator("#content[aria-busy=false]")).to_be_visible()
            assert not errors,errors
            print("PASS committed order survives reload, no duplicate POST, dialog locked and explicit refresh",flush=True)
            browser.close()
    finally:
        process.terminate()
        try: process.wait(timeout=10)
        except subprocess.TimeoutExpired: process.kill();process.wait()
