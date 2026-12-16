"""Comparer deux jeux de traces sans modifier le protocole ni les cibles."""
import gzip,json,sys

def read(path):
    with gzip.open(path,'rt',encoding='utf-8') as f:
        return {(r['lot'],r['id']):r for r in map(json.loads,f)}

def ecarts(r,i):
    return {k for k,v in r['target'].items() if v not in r['runs'][i]['observed'][k]}

avant,apres=map(read,sys.argv[1:3])
assert avant.keys()==apres.keys() and len(avant)==412
for key,r in avant.items():
    assert all(r.get(k)==apres[key].get(k) for k in ('idea','query','target','accept'))
    if key[0]=='fx':
        assert apres[key]['runs']==apres['inn',key[1]]['runs']
out=['# Comparaison des parcours à cibles constantes','',
     'Référence aaf8e61 · 312 idées, deux modes. Les 200 parcours supplémentaires sous Firefox concordent avec Chromium pour les adaptations CORDIS.','',
     '| Lot | Mode | Avant | Après | Gains | Régressions |','|---|---|---:|---:|---:|---:|']
for lot,name in [('inn','CORDIS'),('lib','Libres'),('cat','Catalogue')]:
    ids=[k for k in avant if k[0]==lot]
    for i,mode in enumerate(('Court','Guidé')):
        a,b=[{k for k in ids if not ecarts(rows[k],i)} for rows in (avant,apres)]
        out.append(f'| {name} | {mode} | {len(a)}/{len(ids)} | {len(b)}/{len(ids)} | {len(b-a)} | {len(a-b)} |')
        if a-b:print('Régressions',a-b,file=sys.stderr)
out+=['','## Rubriques CORDIS','','| Champ | Court avant → après | Guidé avant → après |','|---|---:|---:|']
for field in ('domain','what','goal','data'):
    line='| '+field+' |'
    for i in range(2):
        line+=' '+' → '.join(str(sum(field in r['target'] and field not in ecarts(r,i) for k,r in rows.items() if k[0]=='inn')) for rows in (avant,apres))+' |'
    out.append(line)
out+=['','Le champ des données est ciblé dans 17 cas. Les autres rubriques le sont dans 100 cas. Les projets internes reprennent mot pour mot leur titre. La recherche guidée connaît les cibles. Les réponses excédentaires et la qualité du premier essai restent à évaluer.','','## Écarts par cas externe et libre','','Chaque cellule indique les cibles manquantes. Un tiret indique une correspondance complète.','','| N° | Court avant | Court après | Guidé avant | Guidé après |','|---|---|---|---|---|']
for k,r in avant.items():
    if k[0] not in ('inn','lib'):continue
    values=[' · '.join(x['target'][field] for field in sorted(ecarts(x,i))) or '—' for i in range(2) for x in [r,apres[k]]]
    out.append('| '+str(r.get('number',r['id']))+' | '+' | '.join(values)+' |')
print('\n'.join(out))
