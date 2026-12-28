from pathlib import Path
import json
base=Path(__file__).parent
rows=json.loads((base/'sources.json').read_text())
ideas=(base/'idees.txt').read_text().splitlines()
assert len(ideas)==len(rows)==len(set(r['id'] for r in rows))==100
goals={'P':'Un prototype','E':'Un premier événement','M':'Une méthode fiable','F':'Une preuve de faisabilité','D':'Une décision éclairée','S':'Un service utilisable'}
for n,(r,line) in enumerate(zip(rows,ideas),1):
 d,w,g,idea,accept=line.split('|')
 data='Exemples fictifs uniquement' if 'ficti' in idea else 'Données publiques' if any(x in idea for x in ['données publiques','relevés publics','récits publics']) else None
 target=dict(domain=d,what=w,goal=goals[g])
 if data:target['data']=data
 r.update(idea=idea,accept=accept,target=target,query={},number=n)
(base/'innovation.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1)+'\n')
