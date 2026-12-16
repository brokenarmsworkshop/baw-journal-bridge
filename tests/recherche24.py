from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in [pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']),pw.firefox.launch()]:
  p=b.new_page(viewport=dict(width=360,height=740))
  p.set_default_timeout(7000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
  p.goto('https://bridge.test/')
  p.click('#directIdea')
  for key,query in [('domain','programmation'),('how','coder'),('skills','programation'),('needs','PROGRA')]:
   p.evaluate("loadIdea(null);answerWord('Justice')")
   p.fill('#ideaText','Exemple fictif')
   p.fill('#free',query)
   assert p.locator('#routes [data-route]').count()>=4
   p.click(f'#routes [data-route="{key}"]')
   assert p.evaluate("listFor('domain')")==['Justice']
   p.click('#confirmRoute')
   assert p.evaluate("stepKey")=='domain'
   assert p.evaluate("['domain','how','skills','needs'].filter(k=>listFor(k).includes('Programmation'))")==[key]
   if key in ['skills','needs']:assert 'Programmation' not in str(p.evaluate('projectSheet()'))
   if key=='how':assert p.evaluate('projectSheet().caracteristiques.Moyens')==['Programmation']
  p.fill('#free','TermeIntrouvableXYZ')
  p.press('#free','Enter')
  assert 'Aucune expression' in p.inner_text('#routes')
  assert 'TermeIntrouvableXYZ' not in p.evaluate("JSON.stringify({profile,picks})")
  assert not errors,errors
  print(b.version,'PASS',flush=True)
  b.close()
