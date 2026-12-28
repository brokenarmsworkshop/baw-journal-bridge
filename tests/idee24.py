from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in (pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])):
  p=b.new_page(viewport=dict(width=360,height=720))
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(5000)
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
  p.goto('https://bridge.test/')
  p.click('#keep')
  assert p.is_visible('#handoff #actor') and not p.is_visible('#choices')
  p.wait_for_timeout(1100)
  p.click('#begin')
  assert p.evaluate("document.activeElement===ideaText")
  text='  Mon idée 🌱\nDeuxième ligne  '
  p.fill('#ideaText',text)
  assert p.input_value('#ideaTitle')=='Mon idée 🌱'
  p.fill('#ideaTitle','Mon titre')
  p.click('#begin')
  p.click('#begin')
  assert p.input_value('#ideaText')==text and not p.evaluate('localStorage.getItem(bookKey)')
  p.click('#storeIdea')
  p.click('#explore')
  p.fill('#attempt','Tester une balade')
  p.click('#takeaway')
  p.fill('#lesson','Le trajet est accessible')
  p.click('#storeIdea')
  key=p.evaluate('draftId')
  assert key
  p.reload()
  p.click('#begin')
  assert p.input_value('#ideaText')==text and p.input_value('#ideaTitle')=='Mon titre'
  assert p.input_value('#attempt')=='Tester une balade' and p.input_value('#lesson')=='Le trajet est accessible' and p.is_visible('#lesson')
  p.fill('#ideaText','a'*30001)
  assert p.is_disabled('#storeIdea') and len(p.input_value('#ideaText'))==30001
  p.fill('#ideaText','Encore')
  p.click('#storeIdea')
  assert p.evaluate('JSON.parse(localStorage.getItem(bookKey))[0].id')==key
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print(b.version,'PASS',flush=True)
  b.close()
