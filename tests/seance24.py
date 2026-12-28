from playwright.sync_api import sync_playwright
from pathlib import Path
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in [pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])]:
  p=b.new_page(viewport=dict(width=320,height=660))
  p.set_default_timeout(5000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
  p.goto('https://bridge.test/')
  p.click('#directIdea')
  p.fill('#ideaText','CONFIDENTIEL projet de jardin partagé')
  p.click('#showReport')
  assert p.is_visible('#pending') and 'brouillon ouvert' in p.inner_text('#finishSession')
  p.keyboard.press('Escape')
  p.click('#explore')
  p.fill('#attempt','CONFIDENTIEL essai')
  p.click('#takeaway')
  p.fill('#lesson','CONFIDENTIEL acquis')
  p.click('#storeIdea')
  p.click('#storeIdea')
  p.click('#showReport')
  assert p.evaluate('session.since===null && report.scrollWidth<=report.clientWidth')
  with p.expect_download() as download:
   p.click('#exportSession')
  txt=download.value.path().read_text()
  assert 'CONFIDENTIEL' not in txt
  assert 'Fiches d’idée · 1' in txt and 'Acquis conservés · 1' in txt
  p.click('#finishSession')
  assert p.evaluate('!session.saved.size && !session.events.size && JSON.parse(localStorage.getItem(bookKey)).length===1')
  p.fill('#ideaText','Toujours ouvert')
  p.click('#showReport')
  p.click('#finishSession')
  assert p.input_value('#ideaText')=='Toujours ouvert' and p.evaluate('dirty')
  assert not errors,errors
  print(b.version,'PASS',flush=True)
  b.close()
