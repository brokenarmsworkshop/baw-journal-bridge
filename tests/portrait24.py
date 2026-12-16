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
  const selected={activity:['Expertise judiciaire'],kind:['Améliorer une pratique'],what:['Environnement de travail'],domain:['Justice'],job:['Experte judiciaire'],who:['Experte judiciaire'],purpose:['Usage professionnel'],nature:['Numérique'],data:['Dossiers confidentiels'],how:['En local'],goal:['Une méthode fiable'],change:['Sécuriser les données','Rendre le guide applicable','Réduire les tâches manuelles'],needs:['Aide d’un tiers']};
  for(const [k,items] of Object.entries(selected)){
   goQuestion(k);expandedWords=true;
   for(const x of items){
    if(!optionsFor(prompts.find(q=>q[0]===k)).includes(x))throw Error(k+' '+x);
    answerWord(x);
   }
  }
  goQuestion('order');
 }""")
 assert p.locator('#order .rankRow').count()<=5
 for word,n in [('Réduire les tâches manuelles',2),('Sécuriser les données',3),('Rendre le guide applicable',3)]:
  p.get_by_role('button',name=f'{word} · {n} étoiles',exact=True).click(timeout=3000)
 p.click('#nextQ')
 for _ in range(3):p.click('#essentialKeep',timeout=3000)
 p.click('#nextQ')
 sheet=p.evaluate('projectSheet()')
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
 print('Portrait OK')
 b.close()
