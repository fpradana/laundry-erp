import os,sys,tempfile,subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
from pathlib import Path
root=str(Path(__file__).resolve().parent)
with tempfile.TemporaryDirectory() as d:
 env={**os.environ,'DB_PATH':d+'/qa.sqlite','ERP_USERNAME':'qa-owner','ERP_PASSWORD':'SyntheticPassword-QA123','ERP_BUSINESS':'QA Workspace','PORT':'18745'}
 subprocess.run(['node','server/bootstrap.cjs'],cwd=root,env=env,check=True,stdout=subprocess.DEVNULL)
 p=subprocess.Popen(['node','server/server.cjs'],cwd=root,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
  for i in range(30):
   try: urllib.request.urlopen('http://127.0.0.1:18745/api/health',timeout=.5);break
   except: time.sleep(.1)
  with sync_playwright() as w:
   browser=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=6000); page=browser.new_page(viewport={'width':1366,'height':900});page.goto('http://127.0.0.1:18745/',timeout=7000);page.locator('[name=username]').fill('qa-owner',timeout=4000);page.locator('[name=password]').fill('SyntheticPassword-QA123');page.get_by_role('button',name='Masuk',exact=True).click();page.get_by_role('heading',name='Ringkasan outlet').wait_for(timeout=5000);print('PASS browser login and enterprise dashboard');browser.close()
 finally: p.terminate();p.wait(timeout=5)
