"""Importer l'archive CSV ouverte ROME de France Travail, sans requête réseau."""
import csv,io,zipfile,sys,json,hashlib,gzip
from pathlib import Path
src=Path(sys.argv[1])
z=zipfile.ZipFile(src)
def read(name):
    file=next(f for f in z.namelist() if f.startswith('unix_'+name+'_v') and f.endswith('utf8.csv'))
    raw=z.read(file)
    try: text=raw.decode('utf-8-sig')
    except UnicodeDecodeError: text=raw.decode('cp1252')
    rows=csv.reader(io.StringIO(text))
    next(rows)
    for row in rows:
        yield [' '.join(x.split()) for x in row]
groups={}
def add(axis,parents,label):
    if label:
        group=' › '.join(dict.fromkeys(x for x in parents if x))
        groups.setdefault((axis,group),set()).add(label)
for row in read('cr_gd_dp'):
    add('job',[row[3],row[5]],row[1])
    add('domain',[row[3]],row[5])
for row in read('arborescence_secteur_activite'):
    add('domain',['Secteurs'],row[1])
    add('domain',[row[1]],row[3])
for row in read('arborescence_competences'):
    add('ability',[row[1],row[3],row[5],row[8]],row[10])
    add('ability',[row[1],row[3],row[5]],row[8])
for row in read('referentiel_savoir'):
    add('knowledge',[row[2],row[3]],row[1])
out=[[k,path,sorted(words)] for (k,path),words in sorted(groups.items())]
jobs={r[0]:r[1] for r in read('cr_gd_dp')}
ogr={r[9]:r[10] for r in read('arborescence_competences') if r[10]}
ogr.update({r[7]:r[8] for r in read('arborescence_competences') if r[8]})
ogr.update({r[0]:r[1] for r in read('referentiel_savoir')})
labels=list(dict.fromkeys(w for _,_,words in out for w in words))
ids={w:i for i,w in enumerate(labels)}
edges=set()
for code,bloc,_,idx in read('liens_rome_referentiels'):
    if bloc=='5' and code in jobs and ogr.get(idx) in ids:
        edges.add((ids[jobs[code]],ids[ogr[idx]]))
naf={}
for code,sector,_,job,_ in read('arborescence_secteur_naf'):
    if job in jobs:
        naf.setdefault(code.zfill(2)+' · '+sector,set()).add(ids[jobs[job]])
aliases={}
for row in read('referentiel_appellation'):
    if row[3] in jobs:
        aliases.setdefault(ids[jobs[row[3]]],set()).add(row[1])
pack=dict(labels=labels,groups=[[key,path,[ids[w] for w in words]] for key,path,words in out],
          links=sorted(edges),naf={k:sorted(v) for k,v in naf.items()},
          aliases={k:sorted(v) for k,v in aliases.items()})
print(len(labels),len(edges),len(naf),sum(map(len,naf.values())))
raw=json.dumps(pack,ensure_ascii=False,separators=(',',':')).encode()
Path(__file__).with_name('rome.json.gz').write_bytes(gzip.compress(raw,mtime=0))
print(hashlib.sha256(src.read_bytes()).hexdigest())
for key in sorted(set(k for k,_,_ in out)):print(key,len(set(w.casefold() for k,_,words in out if k==key for w in words)))
print('Distincts',len(set(w.casefold() for k,_,words in out for w in words)))
