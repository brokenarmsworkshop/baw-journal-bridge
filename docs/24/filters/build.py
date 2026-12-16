from pathlib import Path
import json
root=Path(__file__).resolve().parent
page=root.parent/'Rencontre.html'
s=page.read_text()
a,b='/* filters:start */','/* filters:end */'
data=json.loads((root/'catalogue.json').read_text())
bundle='const catalogue='+json.dumps(data,ensure_ascii=False).replace('<','\\u003c')+';\n'+(root/'filters.js').read_text()
page.write_text(s[:s.index(a)+len(a)]+'\n'+bundle+s[s.index(b):])
s=page.read_text()
a,b='/* audit:start */','/* audit:end */'
audit=(root/'audit.js').read_text()
page.write_text(s[:s.index(a)+len(a)]+'\n'+audit+s[s.index(b):])
import gzip
def columns(file,n):
    rows=[line.split('|') for line in (root/file).read_text().splitlines() if line and not line.startswith('#')]
    assert all(len(r)==n for r in rows),file
    return rows
topics=[r[:2]+[x.split(';') for x in r[2:]] for r in columns('repertoire.txt',7)]
facets={k:x.split(';') for k,x in columns('facettes.txt',2)}
refs=json.loads(gzip.decompress((root/'rome.json.gz').read_bytes()))
def encode(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
s=page.read_text()
a,b='/* directory:start */','/* directory:end */'
future=columns('metiers-avenir.txt',5)
sources=json.loads((root/'sources-avenir.json').read_text())
assert len({r[2] for r in future})==len(future)
bundle='const futureRoles='+encode(future)+';const futureSources='+encode(sources)+';\n'+'const topics='+encode(topics)+';\nconst facets='+encode(facets)+';\nconst rome='+encode(refs)+';\n'+(root/'directory.js').read_text()
page.write_text(s[:s.index(a)+len(a)]+'\n'+bundle+s[s.index(b):])
# Vue de recette lisible dans un tableur, indépendante des données utilisateurs.
import csv
with (root/'projets-bridge.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.writer(f,delimiter=';',lineterminator='\n')
    writer.writerow(['Univers','Domaine','Projet','Mots associés','Pratiques possibles','Compétences à qualifier','Rôles possibles'])
    for family,domain,tags,projects,methods,skills,roles in topics:
        for project in projects:
            writer.writerow([family,domain,project]+[' · '.join(v) for v in [tags,methods,skills,roles]])
with (root/'metiers-avenir.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.writer(f,delimiter=';',lineterminator='\n')
    writer.writerow(['Famille Bridge','Rôle en français','Compétence proposée par Bridge','Autre compétence proposée par Bridge','Source du rôle ou de la tendance','Lien'])
    for code,family,role,first,second in future:
        source,url=sources['CWA' if code[0].isdigit() else code]
        writer.writerow([family,role,first,second,source+(' '+code if code[0].isdigit() else ''),url])
