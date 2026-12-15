from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in [pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])]:
  p=b.new_page(viewport=dict(width=320,height=660),reduced_motion='reduce')
  p.set_default_timeout(4000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
  p.goto('https://bridge.test/')
  assert 'Bienvenue' in p.inner_text('#intro') and '3 secondes' in p.inner_text('#reminder')
  p.click('#skip')
  p.click('#review')
  assert p.is_visible('#replay') and 'traduction' in p.inner_text('#next')
  p.click('#replay')
  for target in ['cycle','welcome','settings','choices','hint','keep']:
   p.click('#next')
   assert p.locator('.tourTarget').get_attribute('id')==target
   assert p.evaluate('document.documentElement.scrollWidth<=320')
   if target=='cycle':p.click('#cycle')
  p.click('#next')
  p.click('#review')
  assert not p.is_visible('#replay')
  p.click('#next')
  assert p.is_visible('#lead-more')
  p.click('#keep')
  assert all(t in p.inner_text('#status') for t in ['Technique','enregistré','paramètres','3 secondes'])
  p.reload()
  p.click('#review')
  assert not p.is_visible('#replay') and 'configuration' in p.inner_text('#speech')
  p.click('#cycle')
  assert 'enregistré' in p.inner_text('#speech')
  p.click('#next')
  assert p.evaluate("saved===2 && mode===0 && document.activeElement.id==='keep'")
  p.click('#settings')
  assert p.evaluate('document.activeElement===buttons[mode] && saved===2 && mode===0')
  assert not errors,errors
  print(b.version,'PASS',flush=True)
  b.close()
