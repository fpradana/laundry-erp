"""Optional browser smoke: isolated synthetic database, no production data."""
import os, tempfile, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=root/'qa-screenshots-v095';out.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as d:
 env={**os.environ,'DB_PATH':str(Path(d)/'qa.sqlite'),'ERP_USERNAME':'qa-owner','ERP_PASSWORD':'SyntheticPassword-QA123','ERP_BUSINESS':'QA Laundry Studio','PORT':'18748'}
 subprocess.run(['node','server/bootstrap.cjs'],cwd=root,env=env,check=True,stdout=subprocess.DEVNULL)
 proc=subprocess.Popen(['node','server/server.cjs'],cwd=root,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
  for _ in range(50):
   try: urllib.request.urlopen('http://127.0.0.1:18748/api/health',timeout=.5);break
   except Exception: time.sleep(.1)
  with sync_playwright() as p:
   browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=10000)
   page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce');page.set_default_timeout(8000)
   errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
   page.goto('http://127.0.0.1:18748/',timeout=10000)
   page.locator('[name=username]').fill('qa-owner');page.locator('[name=password]').fill('SyntheticPassword-QA123');page.get_by_role('button',name='Masuk',exact=True).click();page.get_by_role('heading',name='Ringkasan outlet',exact=True).wait_for();page.screenshot(path=str(out/'01-dashboard.png'),full_page=True)
   page.locator('[data-route=admin]').click();page.locator('[data-toggle=garment_exceptions]').click();page.locator('dialog button.primary').click();page.locator('[data-route=garment-exceptions]').wait_for();page.locator('[data-route=garment-exceptions]').click();page.get_by_role('heading',name='Kasus pakaian',exact=True).wait_for();page.screenshot(path=str(out/'05-exceptions.png'),full_page=True)
   page.locator('[data-route=admin]').click();page.locator('[data-toggle=bank_reconciliation]').click();page.locator('dialog button.primary').click();page.locator('[data-route=bank-reconciliation]').wait_for();page.locator('[data-route=bank-reconciliation]').click();page.get_by_role('heading',name='Rekonsiliasi bank & QRIS',exact=True).wait_for();page.screenshot(path=str(out/'06-bank.png'),full_page=True)
   page.locator('[data-route=access-audit]').click();page.get_by_role('heading',name='Audit hak akses',exact=True).wait_for();page.screenshot(path=str(out/'07-access-audit.png'),full_page=True)
   for feature,route,title in [('financial_controls','financial-controls','Kontrol keuangan'),('claims','claims','Klaim pelanggan'),('segments','segments','Segmen pelanggan')]:
    page.locator('[data-route=admin]').click();page.locator('[data-toggle='+feature+']').click();page.locator('dialog button.primary').click();page.locator('[data-route='+route+']').wait_for();page.locator('[data-route='+route+']').click();page.get_by_role('heading',name=title,exact=True).wait_for();page.screenshot(path=str(out/('95-'+route+'.png')),full_page=True)
   page.locator('[data-route=machines]').click();page.get_by_role('heading',name='Mesin & aset',exact=True).first.wait_for()
   page.locator('#resource-create').click();page.locator('[name=outlet]').select_option(index=1);page.locator('[name=name]').fill('QA Washer 15');page.locator('[name=kind]').select_option('washer');page.locator('[name=capacity]').fill('15');page.locator('dialog button.primary').click();page.locator('.machine-card80').get_by_text('QA Washer 15').wait_for();page.screenshot(path=str(out/'02-machine.png'),full_page=True)
   page.locator('.table-tools80 input').fill('NOT FOUND');assert page.locator('.table-footer80').get_by_text('Tidak ada hasil').is_visible();page.locator('.table-tools80 input').fill('QA Washer');page.locator('.sort-header80').first.click();assert page.locator('th[aria-sort=ascending]').count()==1
   page.locator('[data-route=reports]').click();page.locator('.finance-summary80').wait_for();page.screenshot(path=str(out/'03-finance.png'),full_page=True)
   page.go_back();page.locator('.machine-card80').wait_for()
   page.set_viewport_size({'width':390,'height':844});page.reload();page.locator('.machine-card80').wait_for();page.screenshot(path=str(out/'04-mobile-machine.png'),full_page=True)
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), 'Page overflows viewport'
   page.locator('#password-change').click();page.locator('[name=current]').fill('SyntheticPassword-QA123');page.locator('[name=password]').fill('SyntheticPassword-QA456');page.locator('dialog button.primary').click();page.locator('#login').wait_for();page.locator('[name=username]').fill('qa-owner');page.locator('[name=password]').fill('SyntheticPassword-QA456');page.get_by_role('button',name='Masuk',exact=True).click();page.locator('#logout').wait_for()
   assert not errors, errors
   browser.close()
  print('PASS v095 browser smoke: machine form/cards, table search/sort, finance, history, mobile')
 finally: proc.terminate();proc.wait(timeout=5)
