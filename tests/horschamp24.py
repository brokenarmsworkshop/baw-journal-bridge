from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in (pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])):
  p=b.new_page(viewport=dict(width=360,height=420))
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_content(html)
  p.evaluate('tourStep(2)')
  p.wait_for_timeout(1600)
  p.evaluate('scrollTo(0,document.body.scrollHeight)')
  p.wait_for_function('!!awayTimer',timeout=2000)
  p.wait_for_timeout(1000)
  p.evaluate('scrollTo(0,0)')
  p.wait_for_function('!awayTimer',timeout=2000)
  p.wait_for_timeout(300)
  y=p.evaluate('scrollTo(0,document.body.scrollHeight);scrollY')
  p.wait_for_function('!!awayTimer',timeout=2000)
  p.wait_for_timeout(4600)
  assert p.evaluate("!actor.style.translate && outside()")
  p.wait_for_function('!!actor.style.translate',timeout=1500)
  p.wait_for_timeout(950)
  assert p.evaluate('!outside() && !awayTimer && stage===2 && scrollY==='+str(y))
  p.evaluate('tourStep(3);toggleGuide(false,false)')
  assert p.evaluate("!actor.style.translate && !awayTimer && !actor.classList.contains('out')")
  assert not errors,errors
  print(b.version,'PASS',flush=True)
  b.close()
