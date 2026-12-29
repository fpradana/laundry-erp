import os,tempfile,subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=root/'qa-screenshots-v076';out.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as d:
 env={**os.environ,'DB_PATH':str(Path(d)/'qa.sqlite'),'ERP_USERNAME':'qa-owner','ERP_PASSWORD':'SyntheticPassword-QA123','ERP_BUSINESS':'QA Workspace','PORT':'18746'}
 subprocess.run(['node','server/bootstrap.cjs'],cwd=root,env=env,check=True,stdout=subprocess.DEVNULL)
 p=subprocess.Popen(['node','server/server.cjs'],cwd=root,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
  for i in range(50):
   try: urllib.request.urlopen('http://127.0.0.1:18746/api/health',timeout=.5);break
   except Exception: time.sleep(.1)
  with sync_playwright() as w:
   browser=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=10000)
   page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce');page.goto('http://127.0.0.1:18746/',timeout=10000)
   page.locator('[name=username]').fill('qa-owner');page.locator('[name=password]').fill('SyntheticPassword-QA123');page.get_by_role('button',name='Masuk',exact=True).click();page.get_by_role('heading',name='Ringkasan outlet').wait_for();page.screenshot(path=str(out/'01-dashboard.png'),full_page=True)
   page.locator('#menu').click();assert page.locator('.shell.collapsed').count()==1;page.locator('#menu').click();page.locator('#nav-search').fill('Antrean');page.locator('[data-route=production-board]').click();page.get_by_role('heading',name='Antrean produksi').wait_for();page.screenshot(path=str(out/'02-production.png'),full_page=True)
   page.reload();page.get_by_role('heading',name='Antrean produksi').wait_for();page.locator('[data-route=orders]').click();page.get_by_role('heading',name='Pesanan & kasir').wait_for();page.screenshot(path=str(out/'03-orders.png'),full_page=True)
   page.set_viewport_size({'width':390,'height':844});page.reload();page.get_by_role('heading',name='Pesanan & kasir').wait_for();page.locator('#menu').click();assert page.locator('aside.open').count()==1;page.screenshot(path=str(out/'04-mobile-menu.png'));page.locator('#nav-overlay').click(position={'x':370,'y':400});page.screenshot(path=str(out/'05-mobile-orders.png'),full_page=True);browser.close()
  print('PASS browser login, dashboard, sidebar, search, route refresh, mobile menu')
 finally: p.terminate();p.wait(timeout=5)
