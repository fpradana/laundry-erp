"""Optional browser smoke: isolated synthetic database, no production data."""
import os, tempfile, subprocess, time, urllib.request, socket
from datetime import datetime, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(os.environ['QA_SCREENSHOT_DIR']).resolve() if os.environ.get('QA_SCREENSHOT_DIR') else root/'qa-screenshots-v158'
# Preserve old evidence; never mix screenshots from different runs.
if out.exists():
 if os.environ.get('QA_SCREENSHOT_DIR'): raise RuntimeError('QA screenshot directory already exists')
 out.rename(root/f'qa-screenshots-v158-previous-{time.time_ns()}')
out.mkdir()
with tempfile.TemporaryDirectory() as d:
 with socket.socket() as sock:
  sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
 url=f'http://127.0.0.1:{port}'
 env={**os.environ,'DB_PATH':str(Path(d)/'qa.sqlite'),'ERP_USERNAME':'qa-owner','ERP_PASSWORD':'SyntheticPassword-QA123','ERP_BUSINESS':'QA Laundry Studio','PORT':str(port)}
 subprocess.run(['node','tools/demo-seed.cjs',env['DB_PATH']],cwd=root,env=env,check=True,stdout=subprocess.DEVNULL)
 proc=subprocess.Popen(['node','server/server.cjs'],cwd=root,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
  for _ in range(50):
   try: urllib.request.urlopen(url+'/api/health',timeout=.5);break
   except Exception: time.sleep(.1)
  with sync_playwright() as p:
   browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=10000)
   page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce');page.set_default_timeout(8000)
   errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
   try:
    page.goto(url+'/',timeout=10000)
    page.locator('[name=username]').fill('qa-owner');page.locator('[name=password]').fill('SyntheticPassword-QA123');page.get_by_role('button',name='Masuk',exact=True).click();page.get_by_role('heading',name='Ringkasan outlet',exact=True).wait_for();page.screenshot(path=str(out/'01-dashboard.png'),full_page=True)
    page.locator('.skip-link100').focus();page.keyboard.press('Enter');assert page.locator('#content').evaluate('(el)=>document.activeElement===el');assert page.locator('#menu').get_attribute('aria-controls')=='main-sidebar'
    def ready():
     page.locator('#content[aria-busy=false]').wait_for()
    def activate_feature(feature,route,title,filename):
     page.locator('[data-route=admin]').click()
     page.get_by_role('heading',name='Administrasi',exact=True).wait_for()
     ready()
     # Feature management is paginated. Search within that card, not the permission matrix.
     card=page.locator('#content .card').filter(has=page.get_by_role('heading',name='Feature management',exact=True))
     search=card.locator('.table-tools80 input[type=search]')
     search.fill(feature)
     toggle=card.locator(f'[data-toggle="{feature}"]')
     toggle.wait_for(state='visible')
     if toggle.get_attribute('data-enabled')=='true':
      toggle.click()
      page.locator('dialog[open] button.primary').click()
      page.locator('dialog[open]').wait_for(state='hidden')
      page.locator(f'[data-route="{route}"]').wait_for()
      ready()
     # A visible route alone is not a pass: open the workspace and verify its heading.
     page.locator(f'[data-route="{route}"]').click()
     page.get_by_role('heading',name=title,exact=True).wait_for()
     ready()
     page.screenshot(path=str(out/filename),full_page=True)
     print(f'PASS feature workspace: {feature}',flush=True)
    activate_feature('garment_exceptions','garment-exceptions','Kasus pakaian','05-exceptions.png')
    activate_feature('bank_reconciliation','bank-reconciliation','Rekonsiliasi bank & QRIS','06-bank.png')
    page.locator('[data-route=access-audit]').click();page.get_by_role('heading',name='Audit hak akses',exact=True).wait_for();ready();page.screenshot(path=str(out/'07-access-audit.png'),full_page=True)
    for feature,route,title in [('financial_controls','financial-controls','Kontrol keuangan'),('claims','claims','Klaim pelanggan'),('segments','segments','Segmen pelanggan')]:
     activate_feature(feature,route,title,'95-'+route+'.png')
    page.locator('[data-route=segments]').click();ready();page.locator('#segment106').click();page.locator('[name=dormant_days]').fill('45');page.locator('[name=repeat_visits]').fill('4');page.locator('dialog button.primary').click();page.locator('dialog[open]').wait_for(state='hidden');ready();assert page.get_by_text('Tidak aktif ≥45 hari',exact=True).count()>0
    activate_feature('production_planning','production-plans','Jadwal produksi','11-planning.png')
    activate_feature('campaigns','campaign-drafts','Draft kampanye','12-campaigns.png')
    # RC51: planning filter and advanced workspace dialogs; isolated fixture.
    page.locator('[data-route=production-plans]').click();ready()
    page.locator('#plan-filter50 [name=q]').fill('RC54-NO-SUCH-ORDER');assert page.locator('#plan-count50').inner_text().startswith('0 dari ')
    page.locator('#plan-reset50').click();page.screenshot(path=str(out/'16-planning-filter.png'),full_page=True)
    page.locator('[data-route=operator-plans]').click();page.get_by_role('heading',name='Penugasan operator',exact=True).wait_for();ready();page.locator('#shift-policy42').click();page.locator('dialog[open] [name=strict]').wait_for();page.keyboard.press('Escape');page.locator('dialog[open]').wait_for(state='hidden');page.screenshot(path=str(out/'17-operator.png'),full_page=True)
    page.locator('[data-route=machine-reservations]').click();page.get_by_role('heading',name='Reservasi mesin',exact=True).wait_for();ready();page.screenshot(path=str(out/'18-reservations.png'),full_page=True)
    page.locator('[data-route=loyalty-summary]').click();page.get_by_role('heading',name='Loyalty & referral',exact=True).wait_for();ready();page.locator('#redemption45').click();page.locator('dialog[open] [name=minPoints]').wait_for();page.keyboard.press('Escape');page.locator('dialog[open]').wait_for(state='hidden');page.screenshot(path=str(out/'19-loyalty.png'),full_page=True)
    page.locator('[data-route=statement-matching]').click();page.get_by_role('heading',name='Mutasi rekening',exact=True).wait_for();ready();page.locator('#statement-import36').click();page.locator('dialog[open] [name=csv]').wait_for();page.keyboard.press('Escape');page.locator('dialog[open]').wait_for(state='hidden');page.screenshot(path=str(out/'20-statements.png'),full_page=True)
    page.locator('[data-route=posted-ledger]').click();page.get_by_role('heading',name='Ledger permanen',exact=True).wait_for();ready();page.locator('#activate20').click();page.locator('dialog[open] [name=confirmed]').wait_for();page.keyboard.press('Escape');page.locator('dialog[open]').wait_for(state='hidden');page.screenshot(path=str(out/'21-ledger-review.png'),full_page=True)
    print('PASS RC51 planning filters and advanced workspace/dialog smoke',flush=True)
    page.locator('[data-route=production-board]').click();ready();page.get_by_role('heading',name='Antrean produksi',exact=True).wait_for();assert page.locator('.lane-scroll11').count()>0;page.screenshot(path=str(out/'08-populated-production.png'),full_page=True)
    page.locator('[data-route=orders]').click();ready();page.get_by_role('heading',name='Pesanan & kasir',exact=True).wait_for();assert page.locator('#order-results').get_by_text('LD-',exact=False).count()>0;assert page.locator('#order-results .table-tools80 input').is_hidden();page.screenshot(path=str(out/'09-populated-orders.png'),full_page=True)
    assert page.locator('#order-results tbody tr').count()==30
    page.locator('#pos-next39').click();page.locator('#pos-prev39:not([disabled])').wait_for()
    page.locator('#pos-prev39').click();page.locator('#pos-next39:not([disabled])').wait_for()
    page.locator('#order-results th').first.locator('button').click();page.locator('#order-results th[aria-sort=ascending]').wait_for()
    # Actual POS form + payment + advancement; API read only to verify persistence.
    before={o['id'] for o in page.evaluate("async()=>await (await fetch('/api/orders')).json()")}
    page.locator('#add').click();form=page.locator('dialog[open]');form.locator('[name=customer]').select_option(index=0);form.locator('[name=due]').fill((datetime.now()+timedelta(days=2)).strftime('%Y-%m-%dT%H:%M'));form.locator('[name=qty]').fill('2');form.locator('[name=notes]').fill('RC14 browser smoke synthetic order');form.locator('button.primary').click();form.wait_for(state='hidden');ready()
    created=[o for o in page.evaluate("async()=>await (await fetch('/api/orders')).json()") if o['id'] not in before];assert len(created)==1;order=created[0];assert order['stage']=='Diterima' and order['paid']==0
    page.locator('#q75').fill(order['receipt']);row=page.locator('#order-results tbody tr').filter(has_text=order['receipt']);row.locator('details summary').click();row.locator('[data-act=pay]').click();form=page.locator('dialog[open]');form.locator('button.primary').click();form.wait_for(state='hidden');ready()
    stored=page.evaluate("async id=>(await (await fetch('/api/orders')).json()).find(o=>o.id===id)",order['id']);assert stored['paid']==stored['total']
    row=page.locator('#order-results tbody tr').filter(has_text=order['receipt']);row.locator('details summary').click();row.locator('[data-act=advance]').click();page.locator('dialog[open] button.primary').click();page.locator('dialog[open]').wait_for(state='hidden');ready();stored=page.evaluate("async id=>(await (await fetch('/api/orders')).json()).find(o=>o.id===id)",order['id']);assert stored['stage']=='Cuci';print('PASS POS create, pay, advance persisted',flush=True)
    page.locator('#reset75').click()
    page.locator('[data-route=order-archive]').click();page.get_by_role('heading',name='Arsip pesanan',exact=True).wait_for();page.locator('#archive33-next').wait_for();assert page.locator('#archive33-results tbody tr').count()==30;page.screenshot(path=str(out/'15-order-archive.png'),full_page=True)
    page.locator('#archive33-next').click();page.locator('#archive33-prev:not([disabled])').wait_for();page.locator('#archive33-filter [name=q]').fill(order['receipt']);page.locator('#archive33-filter button.primary').click();page.locator('#archive33-results tbody tr').filter(has_text=order['receipt']).wait_for();assert page.locator('#archive33-results tbody tr').count()==1
    page.locator('[data-route=machines]').click();page.get_by_role('heading',name='Mesin & aset',exact=True).first.wait_for()
    page.locator('#resource-create').click();page.locator('[name=outlet]').select_option(index=1);page.locator('[name=name]').fill('QA Washer 15');page.locator('[name=kind]').select_option('washer');page.locator('[name=capacity]').fill('15');page.locator('dialog button.primary').click();page.locator('.machine-card80').get_by_text('QA Washer 15',exact=True).wait_for();page.screenshot(path=str(out/'02-machine.png'),full_page=True)
    page.locator('#machine-table106').click();assert page.locator('#machine-list106').is_visible();page.locator('#machine-search14').fill('NOT FOUND');assert page.locator('.table-footer80').get_by_text('Tidak ada hasil').is_visible();page.locator('#machine-search14').fill('QA Washer');page.locator('.sort-header80').first.click();assert page.locator('th[aria-sort=ascending]').count()==1;page.locator('#machine-grid106').click();assert page.locator('#machine-cards106').is_visible();assert page.locator('.machine-card80').count()==1;page.locator('#machine-reset14').click();page.locator('#machine-status14').select_option('busy');assert page.locator('.machine-card80').count()==3;page.locator('#machine-kind14').select_option('dryer');assert page.locator('.machine-card80').count()==0;page.locator('#machine-reset14').click();assert page.locator('.machine-card80').count()==10
    page.locator('[data-route=reports]').click();page.locator('.finance33').wait_for();page.screenshot(path=str(out/'03-finance.png'),full_page=True)
    page.go_back();page.locator('.machine-card80').first.wait_for()
    page.set_viewport_size({'width':390,'height':844});page.reload();page.locator('.machine-card80').first.wait_for();page.screenshot(path=str(out/'04-mobile-machine.png'),full_page=True)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), 'Page overflows viewport'
    page.locator('#machine-out14').select_option(index=1);assert page.locator('.machine-card80').count()<10;page.locator('#machine-reset14').click()
    page.locator('#menu').click();assert page.locator('#menu').get_attribute('aria-expanded')=='true';page.keyboard.press('Escape');assert page.locator('#menu').get_attribute('aria-expanded')=='false';assert page.locator('#menu').evaluate('(el)=>document.activeElement===el');page.locator('#menu').click();page.locator('[data-route=orders]').click();page.get_by_role('heading',name='Pesanan & kasir',exact=True).wait_for();ready();assert page.locator('.order-table14').count()==1;assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');page.screenshot(path=str(out/'13-mobile-orders.png'),full_page=True)
    assert page.locator('#password-change').is_hidden();page.locator('#account-toggle14').click();page.screenshot(path=str(out/'14-mobile-account.png'));page.keyboard.press('Escape');assert page.locator('#password-change').is_hidden();page.locator('#account-toggle14').click();page.locator('#password-change').click();page.locator('[name=current]').fill('SyntheticPassword-QA123');page.locator('[name=password]').fill('SyntheticPassword-QA456');page.locator('dialog button.primary').click();page.locator('#login').wait_for();page.locator('[name=username]').fill('qa-owner');page.locator('[name=password]').fill('SyntheticPassword-QA456');page.get_by_role('button',name='Masuk',exact=True).click();page.locator('#account-toggle14').wait_for()
    assert not errors, errors
   except Exception:
    try:
     page.screenshot(path=str(out/'99-failure.png'),full_page=True,timeout=5000)
    except Exception:
     pass
    raise
   browser.close()
  print('PASS RC58 populated browser smoke: machine form/cards, table search/sort, finance, history, mobile')
 finally: proc.terminate();proc.wait(timeout=5)
