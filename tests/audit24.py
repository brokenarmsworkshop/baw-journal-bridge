from pathlib import Path
import json
from playwright.sync_api import sync_playwright
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in [pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']),pw.firefox.launch()]:
  p=b.new_page(viewport=dict(width=1160,height=820))
  p.set_default_timeout(6000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
  p.goto('https://bridge.test/#audit')
  print(errors,flush=True)
  d=p.locator('dialog[open]')
  d.wait_for()
  print(d.locator('#stats').inner_text(),flush=True)
  p.screenshot(path='../audit-view.png')
  d.locator('#reset').click()
  d.locator('button.box').filter(has_text='Obstacles et essais').click()
  d.locator('button.box').filter(has_text='comment appliquer').click()
  assert 'Si ce résultat' in d.inner_text()
  d.locator('input').fill('Selon la saison')
  links=d.locator('[data-ref="when"]')
  assert links.count()>=2
  links.last.click()
  assert 'Été' in d.locator('#tree').inner_text()
  assert 'Quand cette activité' in d.locator('#tree').inner_text()
  d.locator('#return').click()
  assert d.locator('input').input_value()=='Selon la saison'
  d.locator('input').fill('double saisie')
  assert 'double saisie' in d.locator('#tree').inner_text()
  d.locator('#reset').click()
  d.locator('#expand').click()
  assert 'La procédure distingue' in d.locator('#tree').inner_text()
  d.locator('#close').click()
  p.click('#directIdea')
  p.fill('#ideaText','CONFIDENTIEL_987')
  p.evaluate("catalogue.situations.push({...catalogue.situations[0],label:'Nouvelle situation témoin'})")
  p.click('#toolToggle')
  p.click('#auditOpen')
  p.set_viewport_size(dict(width=360,height=740))
  d.locator('input').fill('situation temoin')
  assert 'Nouvelle situation témoin' in d.inner_text()
  with p.expect_download() as dl:d.locator('#save').click()
  raw=dl.value.path().read_text()
  assert 'CONFIDENTIEL_987' not in raw and 'Nouvelle situation témoin' in raw
  assert len(json.loads(raw)['children'][0]['children'])==p.evaluate('prompts.length')
  p.keyboard.press('Escape')
  d.wait_for(state='detached')
  assert p.input_value('#ideaText')=='CONFIDENTIEL_987' and not errors,errors
  p.evaluate("goQuestion('when')")
  def pick(word):
   p.locator('#options').get_by_text(word,exact=True).click()
  pick('À préciser')
  p.evaluate("goQuestion('order')")
  p.evaluate("document.querySelectorAll('#reviewLinks details').forEach(d=>d.open=true)")
  p.click('[data-review=when]')
  pick('Selon la saison')
  pick('Été')
  p.click('#nextQ')
  assert p.evaluate('stepKey')=='order'
  assert p.evaluate('projectSheet().caracteristiques.Temporalité')==['Selon la saison','Été']
  p.evaluate("goQuestion('compass')")
  p.evaluate("document.querySelectorAll('#reviewLinks details').forEach(d=>d.open=true)")
  p.click('[data-review=when]')
  pick('Selon la saison')
  p.click('#nextQ')
  assert p.evaluate('stepKey')=='compass'
  assert 'Été' not in p.inner_text('#compass') and not errors,errors
  p.evaluate("loadIdea(null);goQuestion('data');answerWord('Données publiques')")
  p.fill('#ideaText','Exemple de test')
  p.click('#doubtQ')
  assert p.evaluate('localOnly()')
  p.evaluate("goQuestion('compass')")
  assert p.locator('[data-review=data]').count()==1
  p.click('[data-review=data]')
  p.click('#storeIdea')
  p.evaluate("loadIdea(records[0])")
  assert p.evaluate("doubts.has('data')&&localOnly()&&reviewOrigin==='compass'")
  p.click('#doubtQ')
  p.click('#nextQ')
  assert p.evaluate("stepKey==='compass'&&!localOnly()")
  assert not p.locator('[data-review=data]').count()
  p.evaluate("goQuestion('needs');answerWord('Je ne sais pas encore');goQuestion('compass')")
  assert 'Besoins' not in str(p.evaluate('projectSheet()'))
  assert p.locator('[data-review=needs]').count()==1
  assert not errors,errors
  print(b.version,'PASS',flush=True)
  b.close()
