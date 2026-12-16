// La carte lit les définitions du moteur, jamais les fiches du recueil.
function auditTree(){
 const node=(name,children=[],flag=false)=>({name,children,flag});
 const leaves=xs=>[...new Set(xs)].map(x=>node(x));
 const labelsByKey=Object.fromEntries(prompts.map(([k,,title])=>[k,title]));
 const links=(xs,key)=>leaves(xs).map(n=>({...n,ref:key}));
 const terms=new Map(catalogue.terms.map(([id,label])=>[id,label]));
 const triggers=ids=>ids.map(id=>node(terms.get(id)||'Référence absente · '+id,[],!terms.has(id)));
 const rules=catalogue.situations;
 const branch=r=>node(r.label,[
  node('Contexte suggéré',r.domains.length?links(r.domains,'domain'):leaves(['Tous les domaines'])),
  ...(r.ids.length?[node('Indices du récit',triggers(r.ids))]:[]),
  node('Changements',links(r.changes,'change')),
  node('Si ce résultat est retenu',[node(r.goal,[node(r.trial,[node(r.expected)])])]),
  node('Autre résultat ou réponse passée',[node('Essai général selon les données, la nature et la finalité')])
 ]);
 const choices=k=>prompts.find(q=>q[0]===k)[3].split('|');
 const byContext=name=>{
  const targets={...suggestions[name]};
  if(Object.hasOwn(jobOptions,name))targets.job=jobOptions[name];
  const items=Object.entries(targets).map(([k,x])=>node(labelsByKey[k]||k,links(x,k)));
  const matches=rules.filter(r=>r.domains.includes(name));
  if(matches.length)items.push(node('Situations proposées',matches.map(branch)));
  if(!items.length)items.push(node('Choix généraux',[],true));
  return node(name,items);
 };
 const contexts=[...new Set([...choices('domain'),...choices('frame'),...choices('kind'),...Object.keys(suggestions),...Object.keys(jobOptions),...rules.flatMap(r=>r.domains)])];
 const question=([k,title,,raw],i)=>{
  const items=[node('Choix de base',leaves(raw.split('|'))),node('Expressions du répertoire',links(facets[k]||[],k))];
  if(axes[k])items.push(node('Détection par famille',axes[k].map(a=>node(a,leaves(catalogue.terms.filter(t=>t[2]===a&&validField(k,t[1])).map(t=>t[1]))))));
  for(const [name,targets] of Object.entries(suggestions))if(targets[k])items.push(node(name,links(targets[k],k)));
  if(k==='frame')for(const [,name,question,options] of frameAxes)items.push(node(name+' — '+question,links(options,'frame')));
  if(k==='job')for(const [name,words] of Object.entries(jobOptions))items.push(node(name,links(words,'job')));
  if(k==='situation')items.push(...rules.map(branch));
  if(k==='place')items.unshift(node('Si contexte territorial, territoire détecté ou déjà renseigné'));
  if(k==='partner')items.unshift(node('Si aide demandée, tiers ou recherche d’aide'));
  for(const r of contextualHints.filter(r=>r.key===k))items.push(node(r.title,links(r.words,k)));
  if(k==='protect')items.push(node('Reprise des valeurs sélectionnées'));
  if(k==='exclude')items.push(node('Reprise des exclusions détectées'));
  if(k==='change'||k==='goal')for(const r of rules)items.push(node(r.label,leaves(k==='change'?r.changes:[r.goal])));
  return {...node(String(i+1).padStart(2,'0')+' · '+labelsByKey[k]+' — '+title,items),id:k};
 };
 const dictionary=[...new Set(catalogue.terms.map(t=>t[2]))].sort().map(axis=>node(axis,catalogue.terms.filter(t=>t[2]===axis).map(([id,label,,aliases])=>node(label+' · '+id,leaves(aliases.split('|'))))));
 const generic=contexts.filter(name=>byContext(name).children[0]?.flag);
 const questions=prompts.map(question);
 // Un renvoi est une clé, jamais une copie récursive de la cible.
 for(const q of questions){
  const base=q.children[0]?.name==='Choix de base'?q.children[0]:q.children.find(n=>n.name==='Choix de base');
  for(const item of base.children){
   const condition=q.children.find(n=>n.name===item.name);
   if(condition)item.ref=q.id;
  }
 }
 const logic=[reviewPoints,filterIdea,activeQuestions,needsPartner,optionsFor,canonicalWord,validField,answerWord,chosenSituation,selectedTrial,cautious,localOnly,canRate,priorities,projectSheet,trialPlan,renderQuestions];
 return node('Qualification',[
  node('Questions dans l’ordre',questions),
  node('Domaines, cadres et types',contexts.map(byContext)),
  node('Obstacles et essais',rules.map(branch)),
  node('Décisions et sorties',[
   node('Recherche par expression',Object.entries(searchRoles).map(([key,[path,hint]])=>node(path,[node(hint),...links(expressionIndex.filter(r=>r.key===key).map(r=>r.label),key)]))),
   node('Boucles de requalification',reviewRules.map(r=>node(labelsByKey[r.key],[node(r.help),...links(['Sans réponse → reprise facultative','Doute → préciser puis confirmer'],r.key)]))),
   node('Données à terme',[node('Sensibles ou inconnues',['Essais fictifs','Traitement local','Partage bloqué'].map(t=>node(t))),node('Autres données',[node('Vérifier le choix local et les exclusions avant tout partage')])]),
   node('Hiérarchiser',[node('Voir plus de critères',priorityLibrary().map(([name,words])=>node(name,leaves(words)))),node('Sans étoile · hors du retrait'),node('1 à 3 étoiles · retrait',leaves(['Essentiel → axe prioritaire','Négociable → compromis','De côté → secondaire'])),node('Principe protégé → Constitution proposée')]),
   node('Portrait',leaves(['Impression PDF','Fiche JSON','Révision des réponses','Premier essai → observation → acquis → prochaine action']))]),
  node('Dictionnaire',dictionary),
  node('Nuages thématiques',Object.entries(catalogue.themes).map(([name,words])=>node(name,leaves(words)))),
  node('Pistes détectées',catalogue.types.map(([name,ids,tip])=>node(name,[...triggers(ids),node(tip)]))),
  node('Sans filtre dédié',leaves(generic),generic.length>0),
  node('Répertoire des projets',topics.map(t=>node(t[0]+' › '+t[1],[
   node('Mots associés',leaves(t[2])),...Object.keys(topicFields).map(k=>node(labelsByKey[k],links(topicWords(t,k),k)))
  ]))),
  node('France Travail · ROME v463',[
   ...Object.entries(sourceTitles).map(([axis,name])=>node(name+' · '+new Set(directoryRows.filter(r=>r.axis===axis).map(r=>r.label)).size)),
   node('Liens NAF → métiers · '+Object.values(rome.naf).flat().length),
   node('Liens métiers → compétences et savoirs · '+rome.links.length)
  ]),
  node('IA et métiers émergents',futureRoles.map(([code,family,role,...examples])=>node(family+' › '+role,[node(futureSources[code.includes('.')?'CWA':code][0]+' '+code),...links([role],'job'),...links(examples,'skills'),...links(examples,'needs')]))),
  node('Conditions du moteur',[...logic.map(fn=>node(fn.name,[node(fn.toString())])),...contextualHints.map(r=>node(r.title,[node(r.test.toString())]))])
 ]);
}
function openAudit(){
 const host=document.createElement('div');
 document.body.append(host);
 const shadow=host.attachShadow({mode:'open'});
 shadow.innerHTML=`<style>
 :host{all:initial}*{box-sizing:border-box}
 dialog{margin:0;border:0;padding:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#071522;color:#edf6ff;font:15px/1.45 system-ui;display:flex;flex-direction:column;color-scheme:dark}
 header{background:#0d2032;padding:17px 4vw;border-bottom:1px solid #26435b}
 h1{font-size:clamp(19px,3vw,27px);margin:0;letter-spacing:-.03em}
 small{color:#74dfd1;letter-spacing:.14em;font-size:11px;font-weight:700}
 p{margin:4px 0;color:#a8bed2;font-size:13px}
 nav{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
 input,button{font:inherit;color:inherit;border:1px solid #35516b;background:#132b41;border-radius:9px;padding:8px 12px}
 input{flex:1;min-width:170px;background:#071522}button{cursor:pointer}button:hover,button:focus-visible{border-color:#76edda;background:#21405a}
 #close{float:right}main{overflow:auto;flex:1;background:radial-gradient(#284056 1px,transparent 1px) 0 0/22px 22px;overscroll-behavior:contain}
 #tree{width:max-content;padding:28px 5vw;min-height:100%;display:flex;align-items:center;--c:#73daca}
 .row,.limb{display:flex;align-items:center;position:relative}
 .limb{padding:5px 0 5px 34px}
 .limb:before,.limb:after,.kids:before{content:'';position:absolute;left:0;top:50%;width:34px;border-top:1px solid var(--c)}
 .limb:after{top:0;height:100%;width:0;border:0;border-left:1px solid var(--c)}
 .limb:first-child:after{top:50%;height:50%}.limb:last-child:after{height:50%}.limb:only-child:after{display:none}
 .kids{margin-left:34px;position:relative}.kids:before{left:-34px}
 .box{max-width:278px;white-space:pre-wrap;overflow-wrap:anywhere;border-radius:10px;background:#10273b;padding:10px 14px;border:1px solid #36516a;border-left:3px solid var(--c);text-align:left}
 button.box{display:flex;align-items:center;gap:15px;justify-content:space-between;min-width:220px}
 b{font-size:12px;color:var(--c);white-space:nowrap}
 .root{background:#153e49;font-size:19px;font-weight:700;min-width:0!important}
 .code{font:13px/1.55 monospace;max-width:680px}
 .ref{display:block;color:#78e3cf;font-size:12px;padding:3px 6px;margin-top:5px;border-color:#45796f}.box:focus{outline:2px solid #ffc768}
 .hit{color:#ffe495;border-color:#ffc671}
 footer{padding:9px 4vw;color:#b0c9d9;background:#0d2032;font-size:13px}
 @media(max-width:600px){header{padding:10px}nav{gap:4px}input{flex-basis:100%}button{font-size:13px;padding:7px}.kids{margin-left:16px}.kids:before{width:16px;left:-16px}.limb{padding-left:16px}.limb:before{width:16px}.box{max-width:210px}button.box{min-width:160px}.root{font-size:14px}.code{max-width:270px}}
 </style><dialog aria-label="Carte d’audit"><header><button id="close">Fermer</button><small>BRIDGE　 /　 AUDIT</small>
 <h1>Carte de qualification</h1><p id="stats"></p>
 <nav><button id="return" hidden>↶ Retour au renvoi</button><input type="search" aria-label="Rechercher une branche" placeholder="Rechercher un mot, une règle, un essai…"><button id="reset">Vue générale</button><button id="expand">Tout ouvrir</button><button id="minus" aria-label="Réduire">−</button><button id="plus" aria-label="Agrandir">+</button><button id="save">JSON</button></nav></header>
 <main><div id="tree"></div></main><footer aria-live="polite"></footer></dialog>`;
 const $=s=>shadow.querySelector(s), dialog=$('dialog'),tree=$('#tree'),input=$('input'),main=$('main');
 const data=auditTree(),opened=new Set([data]);
 const historyStack=[],questions=data.children[0],targets=new Map(questions.children.map(n=>[n.id,n]));
 const titles=Object.fromEntries(prompts.map(([key,,title])=>[key,title]));
 function jump(n){
  const target=targets.get(n.ref);
  if(!target)return;
  historyStack.push({query:input.value,opened:[...opened],x:main.scrollLeft,y:main.scrollTop,n});
  $('#return').hidden=false;
  input.value='';opened.clear();
  for(const x of [data,questions,target,...target.children.filter(c=>c.name==='Choix de base'||c.name===n.name||c.children.some(t=>t.name===n.name))])opened.add(x);
  render(target);
 }
 $('#return').onclick=()=>{
  const state=historyStack.pop();if(!state)return;
  $('#return').hidden=!historyStack.length;
  input.value=state.query;opened.clear();state.opened.forEach(n=>opened.add(n));render();
  main.scrollTo(state.x,state.y);
  [...tree.querySelectorAll('.ref')].find(el=>el.sourceNode===state.n)?.focus({preventScroll:true});
 };
 const colors=['#67dfca','#9bb9ff','#ccadff','#ffbf86','#80d7fc','#95dd97','#f0a3c7','#ffc768','#a2b3c9'];
 $('#stats').textContent=prompts.length+' questions　·　'+catalogue.situations.length+' situations　·　'+catalogue.terms.length+' termes de détection　·　'+topics.length+' familles Bridge　·　'+data.children[7].children.length+' contextes sans filtre dédié';
 const norm=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
 let zoom=1;
 function render(anchor){
  const q=norm(input.value.trim()),paths=new Set(),hits=new Set();
  function find(n){
   for(const c of n.children)if(find(c))paths.add(n);
   if(norm(n.name).includes(q)){hits.add(n);paths.add(n)}
   return paths.has(n);
  }
  if(q)find(data);
  tree.replaceChildren();
  function draw(n,parent,depth,show=false){
   const wrap=document.createElement('div');wrap.className='row';parent.append(wrap);
   const count=n.children.length,open=opened.has(n)||paths.has(n);
   const box=document.createElement(count?'button':'div');
   box.className='box'+(!depth?' root':'')+(hits.has(n)||n.flag?' hit':'')+(n.name.includes('\n')?' code':'');
   box.textContent=n.name;wrap.append(box);
   if(!count){
    if(n.ref&&targets.has(n.ref)){
     const link=document.createElement('button');link.className='ref';link.sourceNode=n;
     link.textContent='↗ '+titles[n.ref];link.dataset.ref=n.ref;
     link.onclick=()=>jump(n);box.append(link);
    }
    return;
   }
   const badge=document.createElement('b');badge.textContent=count+(open?'  −':'  +');box.append(badge);
   box.setAttribute('aria-expanded',open);
   if(n===anchor)requestAnimationFrame(()=>{box.focus({preventScroll:true});box.scrollIntoView({block:'center',inline:'nearest'})});
   box.onclick=()=>{
    if(q){input.value='';opened.clear();for(const x of paths)opened.add(x);opened.add(data)}
    if(open)opened.delete(n);else opened.add(n);
    render(n);
   };
   if(!open)return;
   const kids=document.createElement('div');kids.className='kids';wrap.append(kids);
   n.children.forEach((c,i)=>{
    if(q&&!show&&!hits.has(n)&&!paths.has(c))return;
    const limb=document.createElement('div');limb.className='limb';
    if(!depth)limb.style.setProperty('--c',colors[i%colors.length]);
    kids.append(limb);draw(c,limb,depth+1,show||hits.has(n));
   });
  }
  if(!q||paths.size)draw(data,tree,0);
  $('footer').textContent=q?hits.size+' correspondances dans la carte':'Déplie une branche pour suivre ses connexions. Les nombres indiquent les branches directes. Les fiches privées restent hors de la carte.';
 }
 function home(){historyStack.length=0;$('#return').hidden=true;zoom=1;tree.style.zoom=1;input.value='';opened.clear();opened.add(data);render();main.scrollTo(0,0)}
 input.oninput=()=>{render();main.scrollTo(0,0)};
 $('#reset').onclick=home;
 $('#expand').onclick=()=>{input.value='';function all(n){opened.add(n);n.children.forEach(all)}all(data);render();main.scrollTo(0,0)};
 for(const [id,d] of [['#minus',-.1],['#plus',.1]])$(id).onclick=()=>{zoom=Math.min(1.6,Math.max(.4,zoom+d));tree.style.zoom=zoom};
 $('#save').onclick=()=>{
  const a=document.createElement('a');a.download='Bridge-audit.json';
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 };
 $('#close').onclick=()=>dialog.close();
 dialog.onclose=()=>{host.remove();if(location.hash==='#audit')location.hash=''};
 dialog.showModal();if(innerWidth>940)opened.add(data.children[2]);render();
}
byId('auditOpen').onclick=openAudit;
if(location.hash==='#audit')openAudit();
