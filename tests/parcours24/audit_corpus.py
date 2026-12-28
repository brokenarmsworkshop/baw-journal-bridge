"""Contrôler le corpus de référence et reconstruire sa grille d'audit."""
from pathlib import Path
import csv,gzip,hashlib,json
from collections import Counter

folder=Path('docs/24/recette')
src=Path('tests/parcours24')
with gzip.open(folder/'traces.jsonl.gz','rt') as stream:
    records=list(map(json.loads,stream))
social=json.load(gzip.open(folder/'traces-sociales.json.gz'))[1]
lots={'inn':'innovation','lib':'libres','cat':'catalogue','social':'solidarites'}
for r in social:
    r['lot']='social'
cases=[r for r in records if r['lot']!='fx']+social
assert Counter(r['lot'] for r in cases)==dict(inn=100,lib=15,cat=197,social=200)
assert len({(r['lot'],r['id']) for r in cases})==len(cases)
for lot,name in lots.items():
    expected=[r for r in cases if r['lot']==lot]
    if lot=='cat':
        with open('docs/24/filters/projets-bridge.csv',encoding='utf-8-sig') as f:
            catalogue=list(csv.reader(f,delimiter=';'))[1:]
        assert len(catalogue)==len(expected)
        for row,r in zip(catalogue,expected):
            assert [r['target']['domain'],r['target']['what']]==row[1:3]
    else:
        source=json.loads((src/(name+'.json')).read_text())
        assert len(source)==len(expected)
        for row,r in zip(source,expected):
            assert all(row[k]==r[k] for k in ('id','idea','target','query')),r['id']
with (folder/'audit-512.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f,delimiter=';',lineterminator='\n')
    w.writerow(['Référence','Famille','Idée','Cibles','Écarts courts','Écarts guidés','Orientation de revue','Source'])
    for r in cases:
        key=lots[r['lot']]+'-'+str(r['id'])
        def missing(run):
            return [k for k,v in r['target'].items() if v not in run['observed'][k]]
        short,guided=map(missing,r['runs'])
        review='Témoin à contrôler'
        if guided:review='Vérifier index et routage'
        elif short:review='Examiner les suggestions'
        if key in ['innovation-101271904','solidarites-S083']:review='Discuter la cible'
        url=r.get('url','')
        if r['lot']=='inn':url='https://cordis.europa.eu/project/id/'+r['id']+'/fr'
        w.writerow([key,r.get('group',lots[r['lot']]),r['idea'],' · '.join(r['target'].values()),
                    ' · '.join(r['target'][k] for k in short),' · '.join(r['target'][k] for k in guided),review,url])
for f in [src/(name+'.json') for name in ('innovation','libres','solidarites')]+[Path('docs/24/filters/projets-bridge.csv')]:
    print(hashlib.sha256(f.read_bytes()).hexdigest(),str(f),sep='  ')
