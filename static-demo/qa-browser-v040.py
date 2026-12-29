from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parent
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=6000)
    page=b.new_page(viewport={'width':1440,'height':960})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(p.joinpath('index.html').as_uri(),wait_until='load',timeout=7000)
    page.locator('h1').wait_for(timeout=4000)
    assert not errors,errors
    for k in page.evaluate('catalog.map(x=>x.k)'):
        page.evaluate('(k)=>location.hash=k',k);page.wait_for_function('(k)=>route===k',arg=k,timeout=3000);assert page.locator('h1').count()==1
    print('All 42 routes passed',flush=True)
    page.evaluate("location.hash='users'");page.wait_for_function("route==='users'");page.screenshot(path=str(p/'qa-users-desktop.png'))
    page.get_by_label('Simulasi akun').select_option('u-cashier');assert page.locator('h1').inner_text()=='Workspace Kasir'
    page.evaluate("location.hash='accounting'");page.wait_for_function("location.hash==='#dashboard'")
    page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(p/'qa-cashier-mobile.png'))
    assert not errors,errors
    print('Role preview and deep-link restriction passed; screenshots captured',flush=True)
    b.close()
