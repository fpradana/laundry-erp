from playwright.sync_api import sync_playwright
from pathlib import Path
import mimetypes
p=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1440,'height':960})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def serve(route):
  name=route.request.url.split('/')[-1].split('?')[0] or 'index.html'
  f=p/name
  if not f.is_file():route.fulfill(status=404,body='Not found');return
  route.fulfill(status=200,content_type=mimetypes.guess_type(str(f))[0] or 'text/plain',body=f.read_bytes())
 page.route('http://laundry.test/**',serve)
 page.goto('http://laundry.test/index.html',wait_until='load',timeout=8000)
 page.locator('h1').wait_for(timeout=4000)
 assert not errors,errors
 print('Dashboard loaded');page.screenshot(path=str(p/'dashboard.png'))
 for k in page.evaluate('catalog.map(x=>x.k)'):
  page.evaluate('(k)=>location.hash=k',k);page.wait_for_function('(k)=>route===k',arg=k,timeout=3000);assert page.locator('h1').count()==1
 print('All routes passed')
 page.evaluate("location.hash='orders'");page.wait_for_function("route==='orders'")
 page.screenshot(path=str(p/'orders.png'))
 page.get_by_role('button',name='+ Pesanan baru').click()
 page.locator('[name=customer]').select_option('c1');page.locator('[name=outlet]').select_option('o1');page.locator('[data-sid=s1]').click();page.locator('[data-qty="0"]').fill('2.5');page.locator('[name=discount]').fill('2000');page.locator('[name=taxRate]').fill('10');page.locator('[name=initial]').fill('10000')
 page.screenshot(path=str(p/'pos.png'))
 page.get_by_role('button',name='Buat pesanan',exact=True).click()
 page.wait_for_function("s.orders[0].id==='LD-01029'")
 assert page.evaluate('D.orderTotal(s.orders[0])')==19800
 assert page.evaluate('D.balance(s.orders[0])')==9800
 page.evaluate("detail('LD-01029')");page.get_by_role('button',name='Ubah pesanan').click();page.locator('[data-qty="0"]').fill('3');page.get_by_role('button',name='Simpan perubahan').click();assert page.evaluate('D.orderTotal(s.orders[0])')==24200
 page.evaluate("detail('LD-01029')");page.get_by_role('button',name='Refund',exact=True).click();page.locator('[name=reason]').fill('QA refund');page.get_by_role('button',name='Catat refund').click();assert page.evaluate('D.paid(s.orders[0])')==0
 page.evaluate("detail('LD-01029')");page.get_by_role('button',name='Batalkan',exact=True).click();page.locator('[name=reason]').fill('QA cancellation');page.get_by_role('button',name='Batalkan pesanan').click();assert page.evaluate('s.orders[0].stage')=='Dibatalkan';assert page.evaluate('D.balance(s.orders[0])')==0
 page.reload();assert page.evaluate('s.orders[0].stage')=='Dibatalkan';print('POS create, edit, refund, cancel, persistence passed')
 page.evaluate("location.hash='features'");page.wait_for_function("route==='features'");page.screenshot(path=str(p/'features.png'));page.get_by_role('button',name='Essential',exact=True).click();assert page.locator('nav a[href="#delivery"]').count()==0;page.get_by_role('button',name='Enterprise',exact=True).click();assert page.locator('nav a[href="#delivery"]').count()==1;print('Feature flags passed')
 page.evaluate("location.hash='dashboard'");page.wait_for_function("route==='dashboard'");page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(p/'mobile.png'));assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');print('Mobile viewport passed')
 assert not errors,errors
 print('Browser QA PASS');b.close()
