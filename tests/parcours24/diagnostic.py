"""Comparer le dernier rapport à la variante B du commit fcf807d."""
import collections,gzip,json,subprocess
from pathlib import Path
out=Path('docs/24/recette')
old=json.loads(gzip.decompress(subprocess.check_output(['git','show','fcf807d:docs/24/recette/associations.json.gz'])))['B']
new=[r for r in map(json.loads,gzip.open(out/'traces.jsonl.gz')) if r['lot'] in ('inn','lib')]
assert len(old)==len(new)==115
for x,y in zip(old,new):
    assert all(x[k]==y[k] for k in ('idea','id','target','query'))
def missing(r,i=0):
    return tuple(k for k,v in r['target'].items() if v not in r['runs'][i]['observed'][k])
def metrics(rows):
    problems=collections.Counter(map(missing,rows))
    assert set(problems)<= {(),('domain',),('what',),('domain','what')}
    assert sum(problems.values())==100
    return [problems[key] for key in [(),('domain',),('what',),('domain','what')]]
report=['# Pourquoi le parcours court échoue-t-il ?','',
'Les 100 idées CORDIS reprennent les cibles fixées avant le premier essai. La référence est la variante B de fcf807d. Le pilote choisit le mot exact si le bouton apparaît. Il ne consulte ni recherche ni liste étendue en mode court. Un seul libellé absent suffit à faire échouer la fiche.','',
'| Sur 100 projets | Avant | Après |','|---|---:|---:|']
for label,b,c in zip(['Fiche complète','Domaine seul manquant','Objet seul manquant','Les deux manquants'],metrics(old[:100]),metrics(new[:100])):
    report.append(f'| {label} | {b} | {c} |')
report+=['','## Ce que mesure le test','',
'Les intitulés du domaine et de l’objet doivent apparaître dans les propositions courtes et se retrouver dans la fiche. Une réponse manquée au début modifie parfois les choix suivants. La présence d’un résultat générique ou de données fictives ne compense pas une lacune. La réussite guidée vérifie que le mot est accessible en connaissant déjà la cible.','',
'Deux difficultés se cumulent. Des expressions ordinaires comme « lacs » et « reboisement » étaient peu reliées au vocabulaire des domaines. Par ailleurs, « suivre » décrit une opération compatible avec plusieurs objets. Le classement propose des formes possibles à confirmer. Le test ne mesure ni le choix spontané ni la clarté perçue.','',
'Le corpus a servi à ajuster le dictionnaire. Le score obtenu sur ces idées mesure la progression sur ces exemples, sans garantir le même taux sur des récits inédits. Les questions de planification disposent de tests séparés dans indices.py.','',
'## Gains et pertes','','| Lot | Mode | Avant | Après | Gains | Pertes |','|---|---|---:|---:|---:|---:|']
for label,span in [('CORDIS',slice(100)),('Libres',slice(100,None))]:
    for i,mode in enumerate(('Court','Guidé')):
        a,b=[{r['id'] for r in rows[span] if not missing(r,i)} for rows in [old,new]]
        report.append(f'| {label} | {mode} | {len(a)} | {len(b)} | {len(b-a)} | {len(a-b)} |')
report+=['','## Cibles restant à examiner en parcours court','','Les termes ci-dessous sont les attentes du scénario. Pour chaque objet implicite, demander quel support la personne souhaite produire avant de créer une règle supplémentaire.','','| N° | Idée | Cibles manquantes |','|---|---|---|']
for r in new:
    if missing(r):
        report.append('| '+str(r.get('number',r['id']))+' | '+r['idea']+' | '+' · '.join(r['target'][k] for k in missing(r))+' |')
(out/'DIAGNOSTIC.md').write_text('\n'.join(report)+'\n')
