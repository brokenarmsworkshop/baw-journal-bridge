"""Rejouer sur l'archive CORDIS figée. Sortie JSON sur stdout."""
import zipfile,csv,io,sys,hashlib,re,json
from pathlib import Path
src=Path(sys.argv[1])
assert hashlib.sha256(src.read_bytes()).hexdigest()=='8dce863d6c3f6b1152d7f72be85eb7161ce9c6e7a3502f8912c99b1a87863f6a'
rules={
'IA et données':r'\bAI\b|artificial intelligence|machine learning|large language model',
'Fabrication':r'3d print|manufactur|fabrication|robotic',
'Nature':r'forest|biodiversity|pollinator|mountain|reforestation|wildlife',
'Eau':r'\bwater\b|\briver|ocean|coastal|marine',
'Énergie':r'energy|solar|batteries|battery|renewable',
'Mobilité':r'electric mobility|urban mobility|transport infrastructure|traffic|railway|vehicle|\btransportation|\bcycling|public transport',
'Santé':r'patient|healthcare|mental health|disabilit|healthy age|\behealth',
'Éducation':r'educat|school|teaching|literacy|teacher',
'Culture':r'heritage|museum|music|archaeolog|\bcultural',
'Territoires':r'\burban|\bcities|\brural|citizen'}
with zipfile.ZipFile(src) as z:
 rows=[r for r in csv.DictReader(io.TextIOWrapper(z.open('project.csv'),encoding='utf-8-sig'),delimiter=';') if not re.search(r'cell |cancer|gene |therap|mouse |tumor|biops|pathogen|infect|virus|military|weapon|chemical warfare',r['title'],re.I) and r['startDate'].startswith('2026-') and r['status']=='SIGNED']
rows.sort(key=lambda r:hashlib.sha256(('BAW24v1-'+r['id']).encode()).hexdigest())
used=set();result=[]
for group,pattern in rules.items():
 pool=[r for r in rows if r['id'] not in used and re.search(pattern,r['title'],re.I)]
 print(group,len(pool),file=sys.stderr)
 for r in pool[:10]:
  used.add(r['id'])
  result.append(dict(group=group,id=r['id'],date=r['startDate'],title=' '.join(r['title'].split())))
assert len(used)==100
print(json.dumps(result,ensure_ascii=False,indent=1))
