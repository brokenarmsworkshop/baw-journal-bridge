from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in [pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']),pw.firefox.launch()]:
  p=b.new_page(viewport=dict(width=360,height=740))
  p.set_default_timeout(12000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
  p.goto('https://bridge.test/')
  p.click('#directIdea')
  assert p.evaluate("prompts.every(q=>facets[q[0]]?.length)")
  print(p.evaluate("""()=>({labels:new Set([...expressionIndex.map(r=>r.label),...topics.flatMap(t=>[t[1],...t.slice(3).flat()]),...rome.labels,...Object.keys(rome.naf)].map(searchKey)).size,bridge:new Set([...expressionIndex.map(r=>r.label),...topics.flatMap(t=>[t[1],...t.slice(3).flat()])].map(searchKey)).size,projects:new Set(topics.flatMap(t=>t[3])).size})"""),flush=True)
  for query,topic in [('modelisme','Modélisme naval'),('exposition','Expositions et muséographie'),('jardinage','Jardinage potager'),('foret','Écologie forestière'),('éducation environnement','Éducation à l’environnement'),('IA locale','IA locale'),('makers','Culture maker'),('salon','Aménagement intérieur')]:
   p.fill('#free',query)
   assert p.locator(f'[data-topic="{topic}"]').count(),query
  assert p.locator('[data-topic]').count()>=3
  p.fill('#free','modelisme')
  p.click('[data-topic="Modélisme naval"]')
  p.click('[data-route=domain]')
  p.click('#confirmRoute')
  assert p.evaluate("listFor('domain')")==['Modélisme naval']
  assert 'Maquette de voilier' in p.evaluate("optionsFor(prompts.find(q=>q[0]==='what'))")
  p.click('#directory summary')
  p.select_option('#directoryScope','naf')
  p.fill('#free','agriculture')
  if not p.locator('[data-source=naf]').count():p.fill('#free','culture et production animale')
  p.locator('[data-source=naf]').first.click()
  p.locator('[data-source=job]').first.click()
  p.locator('[data-source=ability]').first.click()
  p.click('[data-route=needs]')
  p.click('#confirmRoute')
  assert p.evaluate("listFor('needs').length===1&&!listFor('job').length&&!listFor('skills').length")
  assert p.evaluate("listFor('domain')")==['Modélisme naval']
  assert p.evaluate("document.documentElement.scrollWidth<=360")
  p.select_option('#directoryScope','future')
  p.fill('#free','MLOps')
  p.click('[data-future="2.8"]')
  assert 'cwa_18398' in p.locator('#routes a').get_attribute('href')
  p.locator('[data-route=skills]').first.click()
  p.click('#confirmRoute')
  assert p.evaluate("listFor('skills').length===1&&!listFor('job').length")
  p.fill('#free','jumeau numérique')
  p.click('[data-future=FR]')
  assert 'francecompetences.fr' in p.locator('#routes a').get_attribute('href')
  p.fill('#free','véhicules électriques')
  p.click('[data-future=WEF]')
  assert 'weforum.org' in p.locator('#routes a').get_attribute('href')
  assert not errors,errors
  print(b.version,'PASS',flush=True)
  b.close()
