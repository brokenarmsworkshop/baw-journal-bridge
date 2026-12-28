from pathlib import Path
from playwright.sync_api import sync_playwright
html=(Path(__file__).resolve().parents[1]/'docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in (pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])):
  p=b.new_page(viewport=dict(width=360,height=660))
  errs=[]
  p.on('pageerror',lambda e:errs.append(str(e)))
  p.set_content(html)
  p.click('#skip')
  p.click('#cycle')
  assert p.evaluate('mode')==2
  p.locator('#cycle').click(delay=750)
  assert p.evaluate('mode')==2 and not p.is_visible('#welcome')
  p.hover('#cycle');p.mouse.down()
  p.wait_for_timeout(1100)
  assert p.evaluate("getComputedStyle(progress).opacity==='1'")
  p.wait_for_timeout(2100)
  p.mouse.up()
  assert p.evaluate('mode')==2 and p.is_visible('#welcome') and p.is_visible('#actor')
  p.click('#cycle')
  assert p.evaluate('mode')==0
  assert not errs,errs
  print(b.version,'PASS')
  b.close()
