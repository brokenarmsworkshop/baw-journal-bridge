from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in [pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']),pw.firefox.launch()]:
  p=b.new_page(viewport=dict(width=360,height=740))
  p.set_default_timeout(6000)
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
  p.goto('https://bridge.test/')
  p.click('#directIdea')
  p.fill('#ideaText','Exemple de guide')
  p.evaluate("""()=>{
   for(const [k,x] of [['change','Rendre le guide applicable'],['protect','Confidentialité'],['exclude','Réduire les coûts'],['domain','Justice']]){
    goQuestion(k);answerWord(x)
   }
   goQuestion('order')
  }""")
  def rate(label,n):
   p.locator('#order').get_by_role('button',name=f'{label} · {n} étoiles',exact=True).click()
  rate('Rendre le guide applicable',3)
  before=p.evaluate('projectSheet()')
  p.click('#morePriorities')
  assert before==p.evaluate('projectSheet()')
  assert 'Justice' not in p.inner_text('#order') and 'Réduire les coûts' not in p.inner_text('#order')
  rate('Sécuriser les données',3)
  rate('Confidentialité',2)
  rate('Réduire les tâches manuelles',2)
  rate('Réduire les tâches manuelles',2)
  p.click('#morePriorities')
  assert p.locator('#order .rankRow').count()==3
  p.click('#nextQ')
  p.click('#essentialKeep')
  p.click('#essentialKeep')
  p.click('#nextQ')
  data=p.evaluate('projectSheet()')
  assert data['axesPrioritaires']==['Rendre le guide applicable','Sécuriser les données','Confidentialité'],data
  assert data['nonNegociables']==['Confidentialité']
  assert p.evaluate("listFor('change')")==['Rendre le guide applicable']
  p.click('#storeIdea')
  p.reload()
  assert p.evaluate('projectSheet()')==data
  print(b.version,'PASS',flush=True)
  b.close()
