import json
from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in (pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])):
  p=b.new_page(viewport=dict(width=360,height=740))
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(4000)
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
  p.goto('https://bridge.test/')
  p.click('#directIdea')
  p.fill('#ideaText','Exemple fictif')
  answers={'frame':'Loisir ou passion','why':'Clarifier une idée','what':'Application','goal':'Un prototype','nature':'Numérique','purpose':'Recherche','data':'Données sensibles','values':'Autonomie','skills':'Expertise métier','needs':'Aide d’un tiers','partner':'Avis juridique','limits':'Peu de temps','trade':'Réduire le périmètre','protect':'Autonomie'}
  for n in range(26):
   key=p.evaluate('stepKey')
   if key=='order':break
   if key=='frame':
    p.click('#frameDetails summary')
    p.locator('#frameAxes').get_by_text('Très pointu',exact=True).click()
   if key in answers:p.locator('#options').get_by_text(answers[key],exact=True).click()
   p.click('#nextQ')
  assert key=='order'
  assert p.is_visible('#fiction') and p.is_disabled('#prepareAdvice')
  p.click('#order [aria-label="Un prototype · 3 étoiles"]')
  p.click('#nextQ')
  for i in range(12):
   if not p.is_visible('#essentialKeep'):break
   p.click('#essentialKeep')
  p.click('#nextQ')
  assert 'Avis juridique' in p.inner_text('#compass')
  p.locator('#compass button',has_text='Constitution').click()
  assert 'Les pactes se décident séparément' in p.inner_text('#compass')
  with p.expect_download() as downloaded:p.locator('#compass button',has_text='JSON').click()
  data=json.loads(downloaded.value.path().read_text())
  p.locator('#compass summary',has_text='fiche brute').click()
  assert json.loads(p.input_value('#compass textarea'))==data
  with p.expect_download() as pdf:p.locator('#compass button',has_text='PDF').click()
  assert pdf.value.suggested_filename=='Bridge-analyse-projet.pdf'
  content=pdf.value.path().read_bytes()
  assert content.startswith(b'%PDF-') and content.endswith(b'%%EOF\n')
  assert 'Avis juridique' not in p.text_content('#printSheet')
  assert data['caracteristiques']['Niveau d’exigence']==['Très pointu']
  assert 'Intention commerciale' not in data['caracteristiques']
  assert data['caracteristiques']['Finalité']==['Recherche']
  assert 'Autonomie' in data['nonNegociables'] and 'Réduire le périmètre' in data['compromis']
  assert 'Avis juridique' not in str(data) and 'Peu de temps' not in str(data)
  assert data['axesPrioritaires'][0]=='Un prototype'
  p.click('#tryNow')
  assert 'Dix minutes' in p.inner_text('#trialPrompt')
  p.select_option('#trialCase',index=1)
  p.click('#adoptTrial')
  assert 'TEST-02' in p.input_value('#attempt') and 'refusée' in p.input_value('#expected')
  assert not p.input_value('#observed') and not p.input_value('#lesson')
  p.click('#takeaway')
  p.fill('#observed','Le titre reste visible')
  p.fill('#lesson','Masquer aussi le titre')
  p.fill('#nextAction','Revoir la maquette')
  p.click('#storeIdea')
  p.reload()
  p.click('#begin')
  assert p.input_value('#observed')=='Le titre reste visible'
  assert p.input_value('#nextAction')=='Revoir la maquette'
  assert 'TEST-02' in p.input_value('#attempt')
  assert p.evaluate('projectSheet()')==data and not errors,errors
  print(b.version,'PASS',flush=True)
  b.close()
