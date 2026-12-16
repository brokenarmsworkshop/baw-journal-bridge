// Les familles Bridge restent indépendantes des nomenclatures professionnelles.
const topicFields={domain:1,what:3,how:4,skills:5,needs:5,job:6};
function topicWords(topic,k){
 const i=topicFields[k];
 return !i?[]:i===1?[topic[1]]:topic[i];
}
const sourceTitles={job:'Métiers ROME',domain:'Domaines ROME',ability:'Compétences ROME',knowledge:'Savoirs ROME',naf:'Secteurs NAF'};
const directoryRows=[];
for(const [axis,path,ids] of rome.groups){
 for(const id of ids)directoryRows.push({axis,path,id,label:rome.labels[id]});
}
for(const label of Object.keys(rome.naf))directoryRows.push({axis:'naf',label,path:'Activités économiques'});
const normalLabels=rome.labels.map(searchKey);
const normalAliases=new Map(Object.entries(rome.aliases).map(([id,a])=>[Number(id),searchKey(a.join(' '))]));
const normalPaths=new Map(rome.groups.map(([,path])=>[path,searchKey(path)]));
const scopeSelect=byId('directoryScope');
scopeSelect.add(new Option('IA et métiers émergents','future'),1);
for(const [key,name] of Object.entries(sourceTitles))scopeSelect.add(new Option(name,key));
function directorySearch(query,host,offer){
 const scope=scopeSelect.value;
 const bits=query.split(' ').filter(Boolean);
 const contains=s=>bits.every(x=>x==='ia'?s.split(' ').includes(x):s.includes(x));
 function pages(rows,show){
  let index=0;
  function more(){
   const stop=Math.min(index+8,rows.length);
   while(index<stop)show(rows[index++]);
   if(index<rows.length)chip(host,'Voir la suite ('+(rows.length-index)+')',e=>{e.currentTarget.remove();more()});
  }
  more();
 }
 function route(key,label,prefix){
  const q=prompts.find(x=>x[0]===key);
  const [path,hint]=searchRoles[key]||['Portrait › '+q[2],q[1]];
  offer({key,label,path:prefix+' › '+path,hint});
 }
 function browse(t){
  host.replaceChildren();
  chip(host,'↶ Résultats',searchRoutes);
  writeLine(host,'h3',t[0]+' › '+t[1]);
  for(const k of Object.keys(topicFields)){
   for(const label of topicWords(t,k))route(k,label,t[1]);
  }
 }
 if(scope==='future'||(scope==='all'&&query)){
  const profiles=futureRoles.filter(([code,...fields])=>contains(searchKey((code.includes('.')?'IA intelligence artificielle ':'')+fields.join(' '))));
  if(profiles.length){
   writeLine(host,'h3','IA et métiers émergents · '+profiles.length);
   pages(profiles,([code,family,role,first,second])=>{
    const button=chip(host,family+' › '+role,()=>{
     host.replaceChildren();chip(host,'↶ Résultats',searchRoutes);
     writeLine(host,'h3',role);
     const [source,url]=futureSources[code.includes('.')?'CWA':code];
     const link=writeLine(host,'a',source+(code.includes('.')?' '+code:'')+' ↗');
     link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.style.color='var(--active)';
     route('job',role,family);
     writeLine(host,'small','Exemples proposés par Bridge. Choisis ce que tu sais faire ou ce pour quoi tu souhaites de l’aide.');
     for(const label of [first,second])for(const field of ['skills','needs'])route(field,label,family);
    });
    button.dataset.future=code;
   });
  }
  if(scope==='future')return;
 }
 const found=topics.filter(t=>contains(searchKey(t.flat().join(' '))));
 if((scope==='all'||scope==='topics')&&found.length){
  writeLine(host,'h3','Familles Bridge · '+found.length);
  pages(found,t=>{chip(host,t[0]+' › '+t[1]+' ›',()=>browse(t)).dataset.topic=t[1]});
 }
 if(scope==='topics'||scope==='field'||scope==='bridge'||scope==='all'&&query.length<3)return;
 function professional(row){
  const {axis,path,label,id}=row;
  const prefix=sourceTitles[axis]+' › '+path;
  const b=chip(host,prefix+' › '+label,()=>{
   host.replaceChildren();chip(host,'↶ Résultats',searchRoutes);
   writeLine(host,'h3',label);
   if(axis==='job')route('job',label,prefix);
   else if(axis==='domain'||axis==='naf')route('domain',label,prefix);
   else{
    route('skills',label,prefix);
    route('needs',label,prefix);
   }
   function linked(title,ids,types){
    const seen=new Set();
    const rows=directoryRows.filter(x=>types.includes(x.axis)&&ids.has(x.id)&&!seen.has(x.id)&&seen.add(x.id));
    if(rows.length){
     writeLine(host,'h3',title+' · '+rows.length);
     pages(rows,professional);
    }
   }
   if(axis==='naf')linked('Métiers associés',new Set(rome.naf[label]),['job']);
   if(axis==='job'){
    linked('Compétences et savoirs associés',new Set(rome.links.filter(x=>x[0]===id).map(x=>x[1])),['ability','knowledge']);
   }
   if(['ability','knowledge'].includes(axis))linked('Métiers associés',new Set(rome.links.filter(x=>x[1]===id).map(x=>x[0])),['job']);
   if(axis==='domain')pages(directoryRows.filter(r=>r.axis==='job'&&r.path.split(' › ').includes(label)),professional);
  });
  b.dataset.source=axis;
 }
 const exact=[],direct=[],others=[];
 for(const r of directoryRows){
  if(scope!=='all'&&scope!==r.axis)continue;
  const text=normalLabels[r.id]||searchKey(r.label);
  if(query&&text===query)exact.push(r);
  else if(contains(text))direct.push(r);
  else if(contains((normalPaths.get(r.path)||'')+' '+text+' '+(r.axis==='job'?normalAliases.get(r.id)||'':'')))others.push(r);
 }
 const rows=[...exact,...direct,...others];
 if(rows.length){
  writeLine(host,'h3','France Travail · '+rows.length+' correspondances');
  pages(rows,professional);
 }
}

// Indices de lecture locaux. Proposer une piste ne valide aucune réponse.
const readingHints={
 domain:{
  'Santé':['patients','patient','soins','médical','médicale','dentaires','hôpital'],
  'Transport ferroviaire':['rails','ferroviaire','trains'],
  'Transport maritime':['navires','port maritime'],
  'Mobilité':['trajet','déplacements','transports','vélo','cyclable'],
  'Finance':['investisseurs','financement','banque'],
  'Construction bois':['chantier bois','ossature bois'],
  'Robotique':['robots','robot','robotisée'],
  'Matériaux':['matériau','alliages','composites'],
  'Photonique':['calcul optique','fibres optiques'],
  'Biodiversité':['pollinisateurs','espèces','insectes'],
  'Agriculture':['agricoles','cultures agricoles','agriculteurs'],
  'Énergie':['énergies','électricité','solaire','éolien'],
  'Climat':['climatique','climatiques'],
  'Archéologie':['archéologiques','fouilles'],
  'Aménagement intérieur':['mon salon','pièce à vivre'],
  'Salons et foires':['stands','salon professionnel'],
  'Services de proximité':['salon de thé'],
  'Justice':['judiciaire','judiciaires']
 },
 what:{
  'Événement':['réunir les habitants','organiser une rencontre','organiser une soirée','rassembler le public'],
  'Atelier':['initier','atelier participatif','organiser des expériences'],
  'Base de connaissances':['classer les études','répertorier','centraliser les connaissances'],
  'Démonstrateur':['faire une démonstration','montrer le fonctionnement'],
  'Simulateur':['simuler','simulation'],
  'Grille d’évaluation':['évaluer','critères d évaluation'],
  'Carte interactive':['cartographier','carte cliquable'],
  'Inventaire':['recenser','inventorier'],
  'Annuaire':['mettre en relation','répertorier les acteurs','répertorier les associations'],
  'Banc de test':['comparer la fiabilité','banc d essai'],
  'Tableau de bord':['suivre les indicateurs','visualiser les indicateurs'],
  'Guide pratique':['guide','pas à pas','pour débutants'],
  'Assistant local':['sur mon poste','assistant hors ligne'],
  'Formation':['former','initier'],
  'Exposition':['exposer'],
  'Agenda':['rendez vous','planifier des rendez vous'],
  'Prototype':['prototyper'],
  'Plan d’affaires':['business plan']
 }
};
// Ces entrées ouvrent des pistes en recherche volontaire. Seules, elles
// n’autorisent pas une spécialisation du domaine dans la liste courte.
const explorationOnly=new Set([
 'maquette','robots','données','data','automatisation','llm','salon','maker',
 'attention','hérault','indépendant','transport','marche','plateau','diffusion',
 'bois','mémoire','transparence','éthique','intelligence artificielle','club',
 'santé','soins','artisanat','justice','nature','psychocriminologie'
]);
function readingSuggestions(key,text){
 if(!associationsActives||!Object.hasOwn(readingHints,key)||!text.trim())return [];
 // Une exclusion coordonnée continue jusqu’à la prochaine proposition.
 const source=expandConnectors(text).split(/[.,;:!?\n]+/).map(part=>
  ' '+searchKey(part).replace(/\b(?:sans(?! (?:code|reseau)\b)|ni|sauf|exclure|pas de|pas d|aucun|aucune|hors(?! (?:ligne|connexion)\b))\b.*?(?=\b(?:avec|mais)\b|$)/g,' ')+' '
 ).join('|');
 const scores=new Map();
 // Le modèle seul ne renseigne ni le lieu d’exécution ni le type de projet.
 if(/\b(?:llm|modele de langage)\b/.test(source)&&/\b(?:sur mon ordinateur|en local|hors ligne|sur mon poste)\b/.test(source)){
  if(key==='domain')scores.set('IA locale',90);
  if(key==='what'&&source.includes(' assistant documentaire '))scores.set('Assistant documentaire hors ligne',90);
 }
 function consider(label,phrase,weight){
  const term=searchKey(phrase);
  if(term.length<3)return;
  if(!source.includes(' '+term+' '))return;
  const score=weight+Math.min(term.length,60);
  if(score>(scores.get(label)||0))scores.set(label,score);
 }
 for(const label of facets[key])consider(label,label,100);
 for(const [label,words] of Object.entries(readingHints[key])){
  for(const word of words)consider(label,word,20);
 }
 for(const t of topics){
  if(key==='domain'){
   consider(t[1],t[1],100);
   for(const alias of t[2])if(!explorationOnly.has(alias))consider(t[1],alias,20);
  }
  for(const project of t[3])consider(key==='domain'?t[1]:project,project,200);
 }
 return [...scores.keys()].sort((a,b)=>scores.get(b)-scores.get(a)).slice(0,3);
}
