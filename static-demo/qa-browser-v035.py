from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes
p=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=6000)
 page=b.new_page(viewport={'width':1440,'height':960})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def serve(route):
  name=route.request.url.split('#')[0].split('?')[0].split('/')[-1] or 'index.html';f=p/name
  route.fulfill(status=200,content_type=mimetypes.guess_type(str(f))[0] or 'text/plain',body=f.read_bytes()) if f.is_file() else route.fulfill(status=404,body='Not found')
 page.route('http://laundry.test/**',serve)
 page.goto('http://laundry.test/index.html#accounting',wait_until='load',timeout=8000)
 page.locator('h1').wait_for(timeout=4000)
 assert page.locator('h1').inner_text()=='Jurnal & akun'
 assert not errors,errors
 for k in page.evaluate('catalog.map(x=>x.k)'):
  page.evaluate('(k)=>location.hash=k',k);page.wait_for_function('(k)=>route===k',arg=k,timeout=3000);assert page.locator('h1').count()==1
 print('All 37 routes and accounting deep-link passed',flush=True)
 page.evaluate("location.hash='statements'");page.wait_for_function("route==='statements'")
 page.screenshot(path=str(p/'qa-statements-desktop.png'))
 page.get_by_role('button',name='Laba rugi',exact=True).click();assert page.get_by_text('Laba rugi periode',exact=True).count()==1
 page.evaluate("location.hash='accounting'");page.wait_for_function("route==='accounting'")
 page.get_by_role('button',name='+ Jurnal manual').click()
 page.locator('[name=description]').fill('QA saldo awal');page.locator('[name=debit]').select_option('1000');page.locator('[name=credit]').select_option('3000');page.locator('[name=amount]').fill('100000');page.get_by_role('button',name='Simpan',exact=True).click()
 assert page.get_by_text('QA saldo awal',exact=True).count()==1
 page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(p/'qa-accounting-mobile.png'));assert not errors,errors
 print('Statement navigation and manual journal passed; screenshots captured',flush=True)
 b.close()
