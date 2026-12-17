"""Contrôles de sélection et d'ambiguïté hors du corpus des 200 initiatives."""
from pathlib import Path
from playwright.sync_api import sync_playwright

base=Path(__file__).parent
html=Path('docs/24/Rencontre.html').read_text()
driver=(base/'drive.js').read_text()
cit='Citoyenneté'
emi='Éducation aux médias et à l’information'
sov='Souveraineté numérique'
examples=[
 ('Simuler un conseil municipal pour mieux comprendre le vote',cit,'Jeu de rôle'),
 ('Je veux faire découvrir le droit de vote aux primo-votants',cit,'Débat public'),
 ('Comment vérifier une rumeur qui circule dans notre école ?',emi,'Atelier de vérification des sources'),
 ('Analyser des articles de presse avec les apprentis',emi,'Grille d’analyse des médias'),
 ('Migrer nos services vers des logiciels libres',sov,'Migration vers des logiciels libres'),
 ('Reprendre le contrôle des données de notre association',sov,'Plan de continuité numérique'),
]
negatives=[
 ('Ouvrir un réseau de prêt de vélos',sov),
 ('Installer un lecteur de médias',emi),
 ('Conserver les archives de la mairie',cit),
 ('Comparer des prix sur Internet',emi),
 ('Organiser une fête sans débat public',cit),
 ('Organiser une soirée sans logiciel libre',sov),
]
with sync_playwright() as pw:
 for b in (pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']),pw.firefox.launch()):
  p=b.new_page(viewport=dict(width=360,height=740),reduced_motion='reduce')
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
  p.goto('https://bridge.test/')
  p.click('#directIdea')
  for idea,domain,what in examples:
   target=dict(domain=domain,what=what)
   r=p.evaluate(driver,dict(idea=idea,target=target,mode=0,query={}))
   assert all(v in r['observed'][k] for k,v in target.items()),(idea,r['observed'],r['first'])
  for idea,label in negatives:
   p.evaluate('loadIdea(null)')
   p.fill('#ideaText',idea)
   assert label not in p.evaluate("optionsFor(prompts[0])"),idea
  for query,label in [('civisme',cit),('EMI',emi),('indépendance numérique',sov)]:
   p.evaluate("loadIdea(null);goQuestion('domain')")
   p.fill('#free',query)
   assert label in p.locator('#routes [data-route=domain]').first.text_content()
   assert not p.evaluate("listFor('domain').length")
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
  assert not errors,errors
  print(b.version,'PASS')
  b.close()
