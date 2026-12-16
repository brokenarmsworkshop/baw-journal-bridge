"""Depuis la racine, fournir deux sorties du pilote, avant puis après."""
import json,csv,gzip,sys
from pathlib import Path
from collections import Counter
out=Path('docs/24/recette')
cases=json.loads(Path('tests/parcours24/solidarites.json').read_text())
assert len(cases)==len({r['url'] for r in cases})==len({r['idea'] for r in cases})==200
assert set(Counter(r['group'] for r in cases).values())=={50}
def read(file):
 rows=list(map(json.loads,Path(file).read_text().splitlines()))
 assert len(rows)==len(cases)
 for case,r in zip(cases,rows):
  assert all(r[k]==v for k,v in case.items()) and len(r['runs'])==2
 return rows
before,after=map(read,sys.argv[1:3])
def misses(r,m):
 return [k for k,v in r['target'].items() if v not in r['runs'][m]['observed'][k]]
groups=list(dict.fromkeys(r['group'] for r in cases))
summary=[]
for group in groups+['Ensemble']:
 counts=[]
 for batch in [before,after]:
  rows=[r for r in batch if group=='Ensemble' or r['group']==group]
  counts.extend(sum(not misses(r,i) for r in rows) for i in [0,1])
 summary.append([group,len(rows),*counts])
print(summary)
for m in [0,1]:
 print('Pertes',m,[r['id'] for r,s in zip(before,after) if not misses(r,m) and misses(s,m)])
 print('Champs manquants',m,Counter(k for s in after for k in misses(s,m)))
compact=[]
with (out/'200-initiatives.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f,delimiter=';',lineterminator='\n')
 w.writerow(['Cas','Thème','Proposition adaptée','Domaine cible','Objet cible','Résultat cible','Manques avant court','Manques avant guidé','Manques après court','Manques après guidé','Répertoire','Titre original','Fiche source'])
 for a,r in zip(before,after):
  target=r['target']
  absent=[' · '.join(target[k] for k in misses(b,m)) for b in [a,r] for m in [0,1]]
  w.writerow([r['id'],r['group'],r['idea'],*target.values(),*absent,r['source'],r['title'],r['url']])
  compact.append(dict(**cases[len(compact)],absent=absent,options=r['runs'][0]['first']))
(out/'traces-sociales.json.gz').write_bytes(gzip.compress(json.dumps([before,after],ensure_ascii=False).encode(),mtime=0))
template=Path('tests/parcours24/initiatives.html').read_text()
(out/'Initiatives.html').write_text(template.replace('/*DATA*/',json.dumps([summary,compact],ensure_ascii=False).replace('<','\\u003c')))
