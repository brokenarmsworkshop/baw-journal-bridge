import json,csv,gzip,sys
from pathlib import Path
from html import escape as h
out=Path('docs/24/recette')
out.mkdir(exist_ok=True)
raw=[]
def read(name,n):
 rows=[json.loads(l) for l in (Path(sys.argv[1])/(name+'.jsonl')).read_text().splitlines()]
 assert len(rows)==len({r['id'] for r in rows})==n
 for r in rows:
  assert len(r['runs'])==2
  raw.append(json.dumps(dict(lot=name,**r),ensure_ascii=False))
 return rows
a,b,c,d=read('inn',100),read('lib',15),read('cat',197),read('fx',100)
assert all(x['id']==y['id'] and x['runs']==y['runs'] for x,y in zip(a,d))
assert all(x['date'].startswith('2026-') for x in a)
(out/'traces.jsonl.gz').write_bytes(gzip.compress(('\n'.join(raw)+'\n').encode(),mtime=0))
def missing(r,i):
 return [k for k,v in r['target'].items() if v not in r['runs'][i]['observed'][k]]
def score(rows,i):
 return sum(not missing(r,i) for r in rows)
groups=list(dict.fromkeys(r['group'] for r in a))
assert len(groups)==10
labels=dict(domain='Domaine',what='Objet',goal='Résultat',data='Données',frame='Cadre',job='Métier',who='Public',place='Lieu',when='Période',how='Moyens',needs='Besoins',skills='Compétences',change='Priorité',kind='Type',situation='Situation')
def obs(s,k):
 return ' · '.join(s['observed'][k]) or '—'
page="""<!doctype html><html lang="fr"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>Bridge • 100 idées 2026</title>
<style>
*{box-sizing:border-box}body{margin:auto;background:#f4f4ed;color:#142d37;font:16px/1.5 system-ui;max-width:1050px;padding:3%}header{background:#102e3c;color:white;padding:5%;border-radius:24px}h1{font:normal clamp(36px,6vw,68px)/1.1 Georgia;margin:18px 0}small,summary span{font-weight:bold;letter-spacing:.06em;color:#087268}header small{color:#86e4c9}article,details{background:white;border-radius:14px;padding:16px;margin:10px 0}summary{cursor:pointer;font-weight:600}summary span{display:block;font-size:13px}input,select{font:inherit;border:1px solid #9db4b1;border-radius:9px;padding:10px;max-width:100%;margin:4px 0}a{color:#05685e}table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:clamp(12px,2vw,16px)}td,th{padding:6px 3px;text-align:left;border-bottom:1px solid #ddd;vertical-align:top}body{overflow-wrap:anywhere}em{color:#a04019}progress{accent-color:#078577;width:90%}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:15px}pre{white-space:pre-wrap}
</style><header><small>BAW JOURNAL BRIDGE　 /　 AUDIT 24</small><h1>100 idées pour 2026</h1>Inspirées de projets Horizon Europe dont le démarrage est daté de 2026. Chaque idée est une adaptation libre à petite échelle. Les critères proposés servent à examiner le premier essai.</header>
<h2>Quels libellés retrouve-t-on dans le portrait ?</h2>"""
for rows,name in [(a,'Idées CORDIS'),(b,'Formulations libres'),(c,'Catalogue interne')]:
 page+=f'<article><b>{name} · {len(rows)} cas</b><br>Listes courtes　{score(rows,0)}　 /　 Avec recherche guidée　{score(rows,1)}</article>'
page+='<p>Un cas compte si toutes ses cibles exactes sont présentes. La recherche connaît les réponses attendues. Ce test mesure leur accessibilité, sans évaluer la pertinence des synonymes ni la réussite humaine.</p><section>'
for g in groups:
 rows=[r for r in a if r['group']==g]
 assert len(rows)==10
 n=score(rows,0)
 page+=f'<div>{h(g)} · {n}/10<br><progress value="{n}" max="10"></progress></div>'
page+='</section><p>Cas complets dès les listes courtes par thème · 10 idées chacun</p><input id="q" placeholder="Rechercher une idée…" aria-label="Recherche"><select id="theme" aria-label="Thème"><option value="">100 idées CORDIS</option>'+''.join('<option>'+h(g)+'</option>' for g in groups+['Formulations libres','Catalogue interne'])+'</select> <select id="etat" aria-label="Résultat"><option value="">Tous les résultats</option><option>Écart persistant</option><option>Guidage nécessaire</option><option>Complet dès le départ</option></select><p id="count" aria-live="polite"></p>'
with (out/'100-idees-2026.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f,delimiter=';',lineterminator='\n')
 w.writerow(['N°','Thème','Idée','Domaine','Objet','Résultat','Données','Écarts courts','Écarts guidés','Premier essai observé','Critère proposé','Début','Projet original','CORDIS'])
 for j,r in enumerate(a+b+c,1):
  g=r.get('group','Formulations libres' if j<=115 else 'Catalogue interne')
  t=r['target']
  x,y=r['runs']
  state='Écart persistant' if missing(r,1) else 'Guidage nécessaire' if missing(r,0) else 'Complet dès le départ'
  absent=' · '.join(t[k] for k in missing(r,0))
  page+=f'<details class="cas" data-g="{h(g)}" data-s="{state}"><summary><span>{j:03}　{h(g)}　 /　 {state}</span>{h(r["idea"])}</summary>'
  if absent:page+='<p><b>Non retrouvés en parcours court</b><br>'+h(absent)+'</p>'
  if j<=100:
   url='https://cordis.europa.eu/project/id/'+r['id']+'/fr'
   page+=f'<p><a href="{url}">{h(r["title"])}</a> · {r["date"]}</p>'
   w.writerow([j,g,r['idea'],*[t.get(k,'') for k in ('domain','what','goal','data')],*[' · '.join(t[k] for k in missing(r,i)) for i in (0,1)],y['trial'],r['accept'],r['date'],r['title'],url])
  page+='<table><tr><th>Rubrique</th><th>Cible</th><th>Court</th><th>Guidé</th></tr>'
  for k,v in t.items():
   page+=f'<tr><td>{labels.get(k,k)}</td><td>{h(v)}</td><td>{h(obs(x,k))}</td><td>{h(obs(y,k))}<br><em>{dict(y["trace"]).get(k,"")}</em></td></tr>'
  page+='</table><p><b>Essai proposé par le Bridge après guidage</b><br>'+h(y['trial'])+'</p>'
  if 'accept' in r:page+='<p><b>Critère à vérifier manuellement</b><br>'+h(r['accept'])+'</p>'
  page+='<details><summary>Parcours guidé et fiche complète</summary><pre>'+h(json.dumps(y,ensure_ascii=False,indent=2))+'</pre></details></details>'
page+="""<footer>Source des titres et dates · Commission européenne, CORDIS, Horizon Europe. Adaptations BAW. Les 215 cas complémentaires sont indépendants du tirage.</footer>
<script>
const [q,t,e]=document.querySelectorAll('input,select'),rows=[...document.querySelectorAll('.cas')];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const keys=rows.map(r=>norm(r.querySelector('summary').innerText||r.querySelector('summary').textContent));
function update(){let n=0;rows.forEach((r,i)=>{
r.hidden=(!t.value&&i>=100)||(t.value&&t.value!==r.dataset.g)||(e.value&&e.value!==r.dataset.s)||!keys[i].includes(norm(q.value));if(!r.hidden)n++});
document.querySelector('#count').textContent=n+' cas affichés'}
document.oninput=update;update()
</script></html>"""
(out/'Recette-2026.html').write_text(page)
