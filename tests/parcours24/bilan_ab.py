"""Comparer les sorties ab.py A et B et produire le bilan de recette."""
import json,sys,gzip
from pathlib import Path
out=Path('docs/24/recette')
def load(path):
    rows=[json.loads(line) for line in Path(path).read_text().splitlines()]
    assert len(rows)==len(set(r['id'] for r in rows))==115
    return rows

def complete(row,i):
    return all(v in row['runs'][i]['observed'][k] for k,v in row['target'].items())

def other(row):
    return sum(x!=row['target'][k] for k,words in row['runs'][0]['first'].items() for x in words)

def metrics(rows):
    return [sum(complete(r,i) for r in rows) for i in (0,1)]+[
        sum(other(r) for r in rows),
        sum(r['runs'][1]['clicks'] for r in rows),
        sum(m=='recherche' for r in rows for k,m in r['runs'][1]['trace'])]

a,b=map(load,sys.argv[1:3])
report=['# Associations dans le recueil · essai comparatif','',
'Les deux variantes emploient le même dictionnaire, les mêmes cibles et le même pilote Chromium. A désactive les suggestions issues du récit et les deux raccourcis. B conserve les associations filtrées. Aucun des 115 récits ne contient les symboles + ou 🚫. Leur fonctionnement fait l’objet de tests séparés.','',
'| Lot | Variante | Court complet | Guidé complet | Choix autres que la cible | Clics guidés | Champs trouvés par recherche |',
'|---|---|---:|---:|---:|---:|---:|']
for lot,label in [('innovation','100 CORDIS'),('libres','15 libres')]:
    for v,rows in zip('AB',[a,b]):
        report.append('| '+label+' | '+v+' | '+' | '.join(map(str,metrics([r for r in rows if r['lot']==lot])))+' |')
report+=['','## Interprétation','',
'Un cas complet contient chaque libellé attendu. Les choix autres que la cible sont comptés dans les listes courtes des seules rubriques ciblées. Ils incluent des alternatives légitimes. Les clics correspondent aux événements DOM de la simulation guidée, navigation comprise. La recherche connaît la réponse. Les saisies clavier sont exclues.','',
'Le pilote ne revient pas en arrière. Les corrections humaines, les hésitations et la clarté perçue nécessitent une recette avec des personnes. La comparaison des fiches guidées contrôle les différences de contenu à réponses identiques. Les cibles ne couvrent pas toute la fiche.','',
'## Écarts par idée','',
'Les colonnes indiquent A puis B. Le numéro renvoie au rapport CORDIS ou aux cas libres L01 à L15.','',
'| Cas | Court complet | Clics guidés | Autres choix | Fiche guidée identique |',
'|---|---|---:|---:|---|']
lost=[]
different=[]
for x,y in zip(a,b):
    assert all(x[k]==y[k] for k in ('id','idea','target','query'))
    assert not any(c in x['idea'] for c in '+🚫')
    key=str(x.get('number',x['id']))
    if complete(x,0) and not complete(y,0):lost.append(key)
    same=x['runs'][1]['sheet']==y['runs'][1]['sheet']
    if not same:different.append(key)
    def pair(fn):return ' → '.join(str(fn(r)) for r in [x,y])
    report.append('| '+' | '.join([key,pair(lambda r:'oui' if complete(r,0) else 'non'),pair(lambda r:r['runs'][1]['clicks']),pair(other),'oui' if same else 'non'])+' |')
report.insert(10,f'\nCas complets perdus en court sur 115 essais comparés — {len(lost)}. Fiches guidées différentes — {len(different)}.\n')
(out/'ASSOCIATIONS.md').write_text('\n'.join(report)+'\n')
(out/'associations.json.gz').write_bytes(gzip.compress(json.dumps(dict(A=a,B=b),ensure_ascii=False).encode(),mtime=0))
