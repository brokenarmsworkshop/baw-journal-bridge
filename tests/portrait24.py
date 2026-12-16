"""Recette du portrait fictif. Argument facultatif pour exporter le PDF."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
 p.goto('https://bridge.test/')
 p.click('#directIdea')
 p.fill('#ideaText','Un environnement de travail sécurisé en local pour une experte judiciaire avec un LLM peut-être. Un guide qui m’a été transmis.')
 p.evaluate("""()=>{
  window.print=()=>{};
 }""")
 answers={'domain':['Justice'],'frame':['Plutôt professionnel'],'kind':['Améliorer une pratique'],'activity':['Expertise judiciaire'],'job':['Experte judiciaire'],'who':['Experte judiciaire'],'what':['Environnement de travail'],'situation':['Je ne sais pas comment appliquer un guide'],'change':['Sécuriser les données','Rendre le guide applicable','Réduire les tâches manuelles'],'goal':['Une méthode fiable','Une procédure qui permet de vérifier une règle du guide'],'purpose':['Usage professionnel'],'nature':['Numérique'],'data':['Dossiers confidentiels'],'how':['En local'],'needs':['Aide d’un tiers']}
 for _ in range(28):
  key=p.evaluate('stepKey')
  if key=='order':break
  for x in answers.pop(key,[]):
   p.locator('#options').get_by_text(x,exact=True).click(timeout=3500)
  p.click('#nextQ')
 assert not answers and key=='order'
 assert p.locator('#order .rankRow').count()<=5
 for word,n in [('Réduire les tâches manuelles',2),('Sécuriser les données',3),('Rendre le guide applicable',3)]:
  p.get_by_role('button',name=f'{word} · {n} étoiles',exact=True).click(timeout=3000)
 p.click('#nextQ')
 for _ in range(3):p.click('#essentialKeep',timeout=3000)
 p.click('#nextQ')
 sheet=p.evaluate('projectSheet()')
 assert sheet['caracteristiques']['Résultat attendu']==['Une procédure qui permet de vérifier une règle du guide']
 assert 'deux dossiers' in sheet['essaiPropose']
 assert sheet['caracteristiques']['Domaine']==['Justice']
 assert sheet['axesPrioritaires']==['Sécuriser les données','Rendre le guide applicable','Réduire les tâches manuelles']
 assert sheet['hypotheses']==['Modèle de langage (LLM)'],sheet
 p.locator('#compass button',has_text='PDF').click(timeout=3000)
 text=p.text_content('#printSheet')
 assert all(x not in text for x in ['Métiers','Été','Aide d’un tiers','transmis','Juriste'])
 assert 'Experte judiciaire' in text
 if len(sys.argv)>1:p.pdf(path=sys.argv[1],format='A4',print_background=True)
 assert p.evaluate("filterIdea('festival en été',catalogue).some(w=>w.label==='Été')")
 assert not p.evaluate("filterIdea('le guide a été transmis',catalogue).some(w=>w.label==='Été')")
 assert sheet['recommandationEssais'] and 'Données à terme' in sheet['caracteristiques']
 p.click('#tryNow')
 p.click('#adoptTrial')
 assert p.input_value('#attempt')==sheet['essaiPropose']
 assert p.input_value('#expected')==sheet['criterePropose']
 p.evaluate('loadIdea(null)')
 assert p.evaluate('stepKey')=='domain'
 p.fill('#ideaText','Créer une association')
 p.locator('#options').get_by_text('Vie associative',exact=True).click(timeout=3000)
 p.click('#nextQ')
 assert p.evaluate('stepKey')=='frame'
 for word in ['Projet associatif','Projet communautaire']:
  p.locator('#options').get_by_text(word,exact=True).click()
 assert p.evaluate("projectSheet().caracteristiques['Cadre du projet']")==['Projet associatif','Projet communautaire']
 assert p.evaluate("listFor('purpose')")==[]
 assert {'Mobiliser les bénévoles','Créer du lien'}<=set(p.evaluate("optionsFor(prompts.find(q=>q[0]==='purpose'))"))
 p.click('#nextQ')
 assert p.evaluate('stepKey')=='kind'
 p.locator('#options').get_by_text('Organiser un événement',exact=True).click(timeout=3000)
 p.click('#nextQ')
 assert 'Expertise judiciaire' not in p.inner_text('#options')
 assert p.evaluate("optionsFor(prompts.find(q=>q[0]==='goal'))")==['Un premier événement']
 assert 'Un prototype' in p.evaluate("optionsFor(prompts.find(q=>q[0]==='goal'),true)")
 p.evaluate("goQuestion('situation');answerWord('La répartition des tâches est floue');goQuestion('goal');answerWord('Un planning où chaque tâche a un responsable')")
 assert 'bénévoles' in p.evaluate("projectSheet().essaiPropose")
 assert 'judiciaire' not in str(p.evaluate('projectSheet()')).lower()
 for role in ['Expert judiciaire','Experte judiciaire','']:
  p.evaluate("""role=>{
   const both=['Experte judiciaire','Expert judiciaire'];
   loadIdea({text:role,profile:{domain:['Justice'],job:both,who:both,when:['En continu']},
    picks:[...both,'En continu'].map(label=>({label,relation:'yes',stars:3,decision:'flex'})),stepKey:'job'});
  }""",role)
  assert p.evaluate("listFor('job')")==p.evaluate("listFor('who')")==[role or 'Experte judiciaire']
  assert p.evaluate("optionsFor(prompts.find(q=>q[0]==='job'),true).filter(x=>judicialRole.test(x)).length")==1
  assert p.evaluate("projectSheet().compromis")==[]
 for rule in p.evaluate("catalogue.situations"):
  p.evaluate("""rule=>{
   loadIdea(null);
   goQuestion('situation');answerWord(rule.label);
   goQuestion('change');
   for(const x of ['A','B','C','D'])answerWord(x);
   goQuestion('goal');answerWord(rule.goal);
  }""",rule)
  assert p.evaluate("listFor('change')")==['A','B','C']
  assert p.evaluate('projectSheet().essaiPropose')==rule['trial']
  p.evaluate("answerWord('Un autre résultat')")
  assert not p.evaluate('projectSheet().essaiPropose')
 for frame in p.evaluate("prompts.find(q=>q[0]==='frame')[3].split('|')"):
  p.evaluate("frame=>{loadIdea(null);goQuestion('frame');answerWord(frame)}",frame)
  assert p.evaluate("['kind','who','purpose'].every(k=>!listFor(k).length&&optionsFor(prompts.find(q=>q[0]===k)).includes(suggestions[listFor('frame')[0]][k][0]))")
  assert p.evaluate("projectSheet().axesPrioritaires")==[]
 p.evaluate("loadIdea(null);goQuestion('frame')")
 p.locator('#options').get_by_text('Plutôt professionnel',exact=True).click()
 p.click('#frameDetails summary')
 for x in ['Interne à l’équipe','Non commercial','Appui au métier','Gain de temps','Moins d’erreurs']:
  p.locator('#frameAxes').get_by_text(x,exact=True).click()
 fields=p.evaluate("projectSheet().caracteristiques")
 assert fields['Intention commerciale']==['Non commercial']
 assert fields['Diffusion']==['Interne à l’équipe']
 assert fields['Place dans l’activité']==['Appui au métier']
 assert fields['Valeur créée']==['Gain de temps','Moins d’erreurs']
 assert 'Niveau d’exigence' not in fields
 print('Portrait OK')
 b.close()
