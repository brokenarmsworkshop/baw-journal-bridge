import {projects,addProject,journalUrl,makePrompt} from "./core.mjs";
import {conversationUrl,registerRoute,identifyRoute,findRoute,normalizeRole} from "./routing.mjs";
import {scanLastAssistant,probeStructure,probeSelection} from "./scan.mjs";
import {issueSignal,issuedFor,parseSignal} from "./protocol.mjs";
import {scanIssuedSignals} from "./signal-scan.mjs";
import {setSignalBadges} from "./signal-badges.mjs";
const $=id=>document.getElementById(id);
function renderProjects(){const selected=$("project").value;$("project").replaceChildren();for(const [id,p] of Object.entries(projects)){const o=document.createElement("option");o.value=id;o.textContent=p.name;$("project").append(o);}if(Object.hasOwn(projects,selected))$("project").value=selected;}
renderProjects();

function clear(){ $("prompt").value=""; $("copy").disabled=true; $("status").textContent=""; }
for(const id of ["project","role","mode"]) $(id).addEventListener("input",()=>{clear();renderAgents();});
$("generate").addEventListener("click",()=>{clear();try{$("prompt").value=makePrompt($("project").value,$("role").value.trim().toUpperCase(),$("mode").value);$("copy").disabled=false;$("status").textContent="Consigne préparée, non envoyée.";}catch(e){$("status").textContent=e.message;}});
$("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("prompt").value);$("status").textContent="Copiée. Colle-la dans le projet ChatGPT approprié.";}catch{$("status").textContent="Copie impossible : sélectionne le texte manuellement.";}});
$("journal").addEventListener("click",async()=>{try{await browser.tabs.create({url:journalUrl($("project").value)});}catch{$("status").textContent="Impossible d’ouvrir GitHub.";}});
$("chat").addEventListener("click",async()=>{try{await browser.tabs.create({url:"https://chatgpt.com/"});}catch{$("status").textContent="Impossible d’ouvrir ChatGPT.";}});

let routes=[],currentTab=null,contextKey="",handoffKey="",refreshSeq=0,manualResult=false;
const logEntries=[];let lastLog="",lastAutoCode="";
function log(code){if(!/^[A-Z_0-9]+$/.test(code)||code===lastLog)return;lastLog=code;logEntries.push(new Date().toISOString()+" "+code);if(logEntries.length>180)logEntries.shift();$("diagnostic-log").value=logEntries.join("\n");}
$("copy-log").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("diagnostic-log").value);status("Journal technique copié (aucune URL ni texte de conversation).");}catch{status("Copie impossible.");}});
$("clear-log").addEventListener("click",()=>{logEntries.length=0;lastLog="";$("diagnostic-log").value="";});
const status=s=>$("status").textContent=s;
async function active(){return (await browser.tabs.query({active:true,currentWindow:true}))[0];}
function identity(){return {project:$("project").value,role:normalizeRole($("role").value)};}
async function boot(){
  const saved=await browser.storage.local.get(["routes","profiles"]);routes=Array.isArray(saved.routes)?saved.routes:[];
  for(const [id,p] of Object.entries(saved.profiles||{})){try{addProject(id,p);}catch{/* invalid saved profile ignored */}}renderProjects();
  const t=await active();currentTab=t;const match=identifyRoute(routes,t?.url);
  if(match){$("project").value=match.project;$("role").value=match.role;status("Agent reconnu : "+match.role);}
}
boot().then(refreshListener).catch(()=>status("Registre indisponible."));
$("associate").addEventListener("click",async()=>{try{
 const t=await active(),i=identity();if(t?.incognito||!conversationUrl(t?.url))throw new Error("Ouvre une conversation ChatGPT et autorise son accès.");const saved=await browser.storage.local.get("routes");routes=Array.isArray(saved.routes)?saved.routes:[];const prior=identifyRoute(routes,t?.url);const target=findRoute(routes,i.project,i.role);
 if((prior&&(prior.project!==i.project||prior.role!==i.role))||(target&&target.url!==conversationUrl(t?.url))){
  if(!confirm("Remplacer l’association existante ?"))return;
 }
 routes=registerRoute(routes,i.project,i.role,t?.url);await browser.storage.local.set({routes});status("Conversation associée à "+i.role+".");await refreshListener();
}catch(e){status(e.message);}});
$("forget").addEventListener("click",async()=>{try{const i=identity();const saved=await browser.storage.local.get("routes");routes=Array.isArray(saved.routes)?saved.routes:[];routes=routes.filter(x=>!(x.project===i.project&&x.role===i.role));await browser.storage.local.set({routes});status("Association oubliée.");await refreshListener();}catch(e){status(e.message);}});
async function openAgent(project,role){
 const target=findRoute(routes,project,role);if(!target){status("Agent "+role+" non associé : ouvre sa conversation et associe-la.");return;}
 if(!conversationUrl(target.url)){status("Adresse invalide.");return;}
 // Optional tabs permission is requested only on explicit navigation.
 let allowed=false;try{allowed=await browser.permissions.request({permissions:["tabs"]});}catch{/* fallback opens a new tab */}
 if(allowed){const tabs=await browser.tabs.query({url:"https://chatgpt.com/*"});const hit=tabs.find(t=>conversationUrl(t.url)===target.url);
 if(hit){await browser.windows.update(hit.windowId,{focused:true});await browser.tabs.update(hit.id,{active:true});return;}}
 await browser.tabs.create({url:target.url});
}
$("target").addEventListener("click",async()=>{try{const i=identity();await openAgent(i.project,i.role);}catch(e){status(e.message);}});
$("scan").addEventListener("click",async()=>{try{
 manualResult=true;handoffKey="";$("handoffs").replaceChildren();log("MANUAL_START");const t=await active();if(!conversationUrl(t?.url))throw new Error("Ouvre une conversation ChatGPT.");
 const sender=identifyRoute(routes,t.url);if(!sender)throw new Error("Associe d’abord cette conversation à son agent.");
 if(t.incognito)throw new Error("Navigation privée exclue.");
 const result=await browser.scripting.executeScript({target:{tabId:t.id},func:scanLastAssistant,args:[sender.url]});
 const live=await active();if(live?.id!==t.id||conversationUrl(live.url)!==sender.url)throw new Error("Conversation modifiée.");
 const data=result[0]?.result;if(data?.status!=="ok"){if(/^THREAD_R\d+_V\d+_U\d+_P\d+_Q\d+_S\d+_A\d+$/.test(data?.code||""))log("MANUAL_"+data.code);log(data?.status==="unavailable"?"MANUAL_DOM_NO_ASSISTANT":data?.status==="wrong-conversation"?"MANUAL_ROUTE_CHANGED":"MANUAL_NO_RESULT");throw new Error("Dernier message non détectable — consulter le journal technique.");}
 if(data.code==="DOM_OK_THREAD_PROSE")log("MANUAL_COMPAT_THREAD_PROSE");if(!data.roles.length){log("MANUAL_DOM_OK_NO_HANDOFF");renderHandoffs(sender,[],true);status("Lecture réussie : aucune transmission explicite détectée.");return;}log("MANUAL_HANDOFF_FOUND");
 renderHandoffs(sender,data.roles,true);
 status("Destinataires détectés. Aucun message ni journal transmis automatiquement.");
}catch(e){log("MANUAL_FAILED");status(e.message);}});

const host="https://chatgpt.com/*";
function renderAgents(){const root=$("agent-list");root.replaceChildren();const list=routes.filter(r=>r.project===$("project").value);if(!list.length){const p=document.createElement("p");p.textContent="Aucun agent associé à ce projet.";root.append(p);}
 for(const r of list){const b=document.createElement("button");b.textContent=r.role+" · Ouvrir la conversation";b.addEventListener("click",()=>openAgent(r.project,r.role).catch(e=>status(e.message)));root.append(b);}}
function renderHandoffs(route,roles,manual=false){const key=JSON.stringify([route?.url,roles,manual]);if(key===handoffKey)return;handoffKey=key;const root=$("handoffs");root.replaceChildren();
 if(!route||!roles.length){const p=document.createElement("p");p.textContent=manual?"Lecture réussie : aucun destinataire détecté.":"Aucune transmission affichée.";root.append(p);return;}
 for(const role of roles){const b=document.createElement("button");b.textContent="→ "+role+" · Transmission proposée";b.addEventListener("click",()=>openAgent(route.project,role).catch(e=>status(e.message)));root.append(b);}}
$("grant-host").addEventListener("click",async()=>{try{const ok=await browser.permissions.request({origins:[host]});status(ok?"Accès autorisé. Le listener reste désactivé sans accord par conversation.":"Accès refusé.");await refreshListener();}catch(e){status(e.message);}});
async function refreshListener(){
 const seq=++refreshSeq;let t,saved;try{saved=await browser.storage.local.get(["routes","profiles"]);}catch{if(seq===refreshSeq){setHeader(null,"off","État indisponible",false);log("HEADER_STORAGE_UNAVAILABLE");}return;}try{t=await active();}catch{if(seq===refreshSeq){setHeader(null,"warn","Onglet indisponible",true);log("HEADER_TAB_UNAVAILABLE");}return;}if(seq!==refreshSeq)return;
 currentTab=t;routes=Array.isArray(saved.routes)?saved.routes:[];
 for(const [id,p] of Object.entries(saved.profiles||{})){if(!Object.hasOwn(projects,id)){try{addProject(id,p);renderProjects();}catch{}}}
 const url=conversationUrl(t?.url),route=!t?.incognito?identifyRoute(routes,url):null;
 const key=JSON.stringify([t?.id,url,route?.project,route?.role,route?.listener===true,route?.bjbAuto===true]);if(key!==contextKey){contextKey=key;manualResult=false;$("signal-marker").value="";$("signal-copy").disabled=true;$("signal-results").replaceChildren();clear();handoffKey="";renderHandoffs(null,[]);if(route&&Object.hasOwn(projects,route.project)){$("project").value=route.project;$("role").value=route.role;}renderAgents();}
 const permitted=await browser.permissions.contains({origins:[host]});if(seq!==refreshSeq)return;
 $("grant-host").hidden=permitted;
 $("tab-context").textContent=t?.incognito?"Navigation privée exclue":route?"Agent actif : "+route.role:url?"Conversation non associée":"Onglet non reconnu — ouvrir ChatGPT ou autoriser l’accès";
 let label="Arrêté — conversation non autorisée",kind="off",roles=null,code="AUTO_OFF";
 if(route?.listener===true){if(!permitted){label="Permission Firefox manquante";kind="warn";code="AUTO_PERMISSION_MISSING";}
 else{try{const data=await browser.tabs.sendMessage(t.id,{type:"BAW_STATUS"});if(data?.status==="active"&&Array.isArray(data.roles)){label="Actif — "+data.roles.length+" destinataire(s)";kind="on";roles=data.roles;code=data.code==="DOM_OK_THREAD_PROSE"?"AUTO_DOM_OK_THREAD_PROSE":"AUTO_DOM_OK";if(data.code==="DOM_OK_THREAD_PROSE")label+=" (compatibilité)";}else{label=data?.code==="DOM_NO_ASSISTANT"?"Page détectée — aucun message assistant reconnu":data?.code==="CHECK_DENIED"?"Autorisation interne refusée":"En attente — "+(data?.code||"état indéterminé");kind="warn";code=(["DOM_NO_ASSISTANT","CHECK_DENIED","SCAN_ERROR","INIT_ERROR","STARTING","STOPPED","ROUTE_CHANGED"].includes(data?.code)||/^THREAD_R\d+_V\d+_U\d+_P\d+_Q\d+_S\d+_A\d+$/.test(data?.code||""))?data.code:"AUTO_UNKNOWN";}}catch{label="Listener non joignable — réactiver ou recharger";kind="warn";code="AUTO_NO_RECEIVER";}}}
 if(seq!==refreshSeq)return;
 $("listener-state").textContent=label;$("listener-state").dataset.state=kind;setHeader(route,kind,label,true);
 if(roles!==null){renderHandoffs(route,roles);manualResult=false;}else if(!manualResult&&kind==="warn")renderHandoffs(null,[]);
 if(code!==lastAutoCode){lastAutoCode=code;log(code);}
 await refreshBjbAuto(route,t,permitted,seq);if(seq!==refreshSeq)return;
 $("listen").disabled=!route;$("stop-listen").disabled=!route?.listener;$("scan").disabled=!route;$("associate").disabled=!url||!!t?.incognito;
}
$("listener-state").addEventListener("click",()=>refreshListener().catch(()=>status("Diagnostic indisponible.")));
$("listen").addEventListener("click",async()=>{try{
 const t=currentTab,route=identifyRoute(routes,t?.url);if(!route||t.incognito)throw new Error("Associe une conversation hors navigation privée.");
 if(!await browser.permissions.request({origins:[host]})){status("Permission refusée. Détection manuelle toujours possible.");return;}
 const saved=await browser.storage.local.get("routes");routes=Array.isArray(saved.routes)?saved.routes:[];
 const live=await active();if(live?.id!==t.id||conversationUrl(live.url)!==route.url)throw new Error("Conversation modifiée.");
 const current=identifyRoute(routes,t.url);if(!current||current.project!==route.project||current.role!==route.role)throw new Error("Association modifiée.");
 routes=routes.map(r=>r===current?{...r,listener:true}:r);await browser.storage.local.set({routes});
 log("AUTO_INJECT_START");try{await browser.scripting.executeScript({target:{tabId:t.id},files:["auto-listener.js"]});log("AUTO_INJECT_OK");}catch{log("AUTO_INJECT_FAILED");throw new Error("Échec d’injection — journal technique disponible.");}
 status("Surveillance autorisée pour "+route.role+" ; reprise automatique après rechargement.");await refreshListener();
}catch(e){status(e.message);}});
$("stop-listen").addEventListener("click",async()=>{try{
 const t=await active(),saved=await browser.storage.local.get("routes");routes=Array.isArray(saved.routes)?saved.routes:[];
 const route=identifyRoute(routes,t?.url);if(!route)throw new Error("Conversation non associée.");
 routes=routes.map(r=>r===route?{...r,listener:false}:r);await browser.storage.local.set({routes});
 await browser.action.setBadgeText({tabId:t.id,text:""});status("Autorisation de cette conversation retirée.");await refreshListener();
}catch(e){status(e.message);}});

$("add-project").addEventListener("click",async()=>{try{
 const id=crypto.randomUUID();const p=addProject(id,{name:$("new-name").value,repo:$("new-repo").value,branch:$("new-branch").value,journal:$("new-journal").value,pilot:$("new-pilot").value,rules:$("new-rules").value});
 const saved=await browser.storage.local.get("profiles");await browser.storage.local.set({profiles:{...(saved.profiles||{}),[id]:p}});renderProjects();$("project").value=id;status("Profil local ajouté.");renderAgents();
}catch(e){status(e.message);}});

// A sidebar lives across tab changes; never reuse an old tab context.
const update=()=>refreshListener().catch(()=>{});
browser.tabs.onActivated.addListener(update);
browser.tabs.onUpdated.addListener((id,change)=>{if(id===currentTab?.id&&(change.url||change.status==="complete"))update();});
browser.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&(changes.routes||changes.profiles)){update();renderAgents();}});
setInterval(update,2500);

$("probe-dom").addEventListener("click",async()=>{try{
 log("PROBE_START");const t=await active(),saved=await browser.storage.local.get("routes");const route=identifyRoute(Array.isArray(saved.routes)?saved.routes:[],t?.url);
 if(t?.incognito||!route){log("PROBE_NOT_ASSOCIATED");throw new Error("Associe la conversation avant le diagnostic.");}
 const result=await browser.scripting.executeScript({target:{tabId:t.id},func:probeStructure,args:[route.url]});
 const live=await active();if(live?.id!==t.id||conversationUrl(live.url)!==route.url){log("PROBE_ROUTE_CHANGED");return;}
 const data=result[0]?.result;if(data?.status!=="ok"){log("PROBE_NO_RESULT");return;}
 const keys=["MAIN","ARTICLES","ROLE_ASSISTANT","TURN_ASSISTANT","AUTHOR_ASSISTANT","ROLE_USER","TURN_USER","MESSAGE_ROLE","TURN_ATTRIBUTE","AUTHOR_ROLE","TURN_TESTID","MESSAGE_TESTID","ASSISTANT_TESTID","MARKDOWN","PROSE","IFRAMES","CHAT_REGION","LIVE_REGION","ASSISTANT_LABEL","MESSAGE_ID","ARTICLE_ROLE","TURN_ID","TURN_ROLE","ASSISTANT_CLASS","OPEN_SHADOW_ROOTS"];
 for(const key of keys){const n=data.counts?.[key];if(Number.isInteger(n)&&n>=0&&n<=99999)log("PROBE_"+key+"_"+n);}
 log("PROBE_COMPLETE");status("Diagnostic terminé. Copie le journal technique.");
}catch{log("PROBE_FAILED");status("Diagnostic impossible — vérifie l’association et l’autorisation.");}});

$("probe-selection").addEventListener("click",async()=>{try{
 log("SEL_START");const t=await active(),saved=await browser.storage.local.get("routes");const route=identifyRoute(Array.isArray(saved.routes)?saved.routes:[],t?.url);
 if(t?.incognito||!route){log("SEL_NOT_ASSOCIATED");return;}
 const result=await browser.scripting.executeScript({target:{tabId:t.id},func:probeSelection,args:[route.url]});
 const live=await active();if(live?.id!==t.id||conversationUrl(live.url)!==route.url){log("SEL_ROUTE_CHANGED");return;}
 const data=result[0]?.result;
 if(data?.status==="no-selection"){log("SEL_NO_SELECTION");for(const key of ["total","accessible"]){const n=data.frames?.[key];if(Number.isInteger(n)&&n>=0&&n<=99999)log("SEL_FRAMES_"+key.toUpperCase()+"_"+n);}status("Aucune sélection visible. Sélectionne un mot de la réponse.");return;}
 if(data?.status!=="ok"||!Array.isArray(data.levels)){log("SEL_NO_RESULT");return;}
 for(const [i,l] of data.levels.slice(0,28).entries()){if(!/^[A-Z0-9-]{1,21}$/.test(l.tag)||!Number.isInteger(l.children)||!Number.isInteger(l.siblings))continue;log("SEL_"+i+"_"+l.tag.replace(/-/g,"_")+"_CHILDREN_"+l.children+"_SIBLINGS_"+l.siblings);for(const token of (l.tokens||[]).slice(0,30))if(/^[A-Z_0-9]+$/.test(token))log("SEL_"+i+"_"+token);}
 log("SEL_COMPLETE");status("Diagnostic de la réponse terminé — copie le journal.");
}catch{log("SEL_FAILED");status("Diagnostic de sélection impossible.");}});

async function signalContext(){
 const t=await active(),saved=await browser.storage.local.get(["routes","bjbState"]);
 const all=Array.isArray(saved.routes)?saved.routes:[],route=identifyRoute(all,t?.url);
 if(t?.incognito||!route)throw Error("Associe le chat actif hors navigation privée.");
 return {t,all,route,state:saved.bjbState};
}
async function checkSignalContext(c){
 const live=await signalContext();
 if(live.t.id!==c.t.id||live.route.url!==c.route.url||live.route.project!==c.route.project||live.route.role!==c.route.role||live.route.conversationId!==c.route.conversationId)throw Error("Association modifiée.");
}
$("signal-create").addEventListener("click",async()=>{try{
 const c=await signalContext(),dest=$("signal-target").value.trim().toUpperCase();
 const next=issueSignal(c.state,c.route,$("signal-type").value,dest);
 await checkSignalContext(c);
 await browser.storage.local.set({routes:c.all.map(r=>r===c.route?next.route:r),bjbState:next.state});
 $("signal-marker").value=next.marker;$("signal-copy").disabled=false;log("BJB_CREATED");status("Signal créé localement, non transmis.");
}catch(e){status(e.message);log("BJB_CREATE_FAILED");}});
$("signal-copy").addEventListener("click",async()=>{try{
 const c=await signalContext(),marker=$("signal-marker").value;
 if(!issuedFor(c.state,c.route).includes(marker))throw Error("Signal hors contexte.");
 await navigator.clipboard.writeText("Test BAW Journal Bridge : restitue exactement le marqueur suivant sur une ligne seule, sans bloc de code. Ceci est un signal de test, pas une transmission validée.\n\n"+marker);
 status("Consigne copiée. Colle-la dans ce chat.");log("BJB_COPIED");
}catch(e){status(e.message);}});
$("signal-scan").addEventListener("click",async()=>{try{
 $("signal-results").replaceChildren();log("BJB_SCAN_START");const c=await signalContext(),markers=issuedFor(c.state,c.route);
 if(!markers.length)throw Error("Crée d’abord un signal pour ce chat.");
 const res=await browser.scripting.executeScript({target:{tabId:c.t.id},func:scanIssuedSignals,args:[c.route.url,markers]});
 await checkSignalContext(c);
 const d=res[0]?.result;if(d?.status!=="ok"||!Array.isArray(d.matches))throw Error("Zone de conversation indisponible.");
 const valid=[...new Set(d.matches)].filter(x=>markers.includes(x)).map(parseSignal);
 for(const p of valid){const row=document.createElement("p");row.textContent=p.type+" → "+p.destination+" · Signal non attribué, non vérifié";$("signal-results").append(row);
 if(p.destination!=="GIT"){const btn=document.createElement("button");btn.textContent="Ouvrir "+p.destination+" (navigation uniquement)";btn.addEventListener("click",()=>openAgent(c.route.project,p.destination).catch(e=>status(e.message)));$("signal-results").append(btn);}}
 log("BJB_MATCH_"+valid.length);status(valid.length?valid.length+" proposition(s) à vérifier dans Git.":"Aucun signal émis retrouvé dans le chat visible.");
}catch(e){log("BJB_SCAN_FAILED");status(e.message);}});

let headerRoute=null;
function setHeader(route,kind,label,storageOk){
 headerRoute=route;
 $("header-project").textContent=route?projects[route.project]?.name||route.project:"Aucun projet actif";
 $("header-agent").textContent=route?route.role:"—";
 $("header-git").dataset.state=route?"warn":"off";$("header-git").disabled=!route;$("header-git-state").textContent=route?"Non vérifié":"Sans projet";
 $("header-chat").dataset.state=route?"on":"off";$("header-chat-state").textContent=route?"Associé":"Non associé";
 $("header-db").dataset.state=storageOk?"on":"error";$("header-db-state").textContent=storageOk?"Lisible":"Erreur";
 $("header-listener-light").dataset.state=kind;$("header-listener-state").textContent="Listener : "+label;
}
$("header-git").addEventListener("click",async()=>{try{const c=await signalContext();if(!headerRoute||c.route.url!==headerRoute.url||c.route.project!==headerRoute.project)throw Error("Conversation modifiée.");await browser.tabs.create({url:journalUrl(c.route.project)});}catch(e){status(e.message);}});
$("header-chat").addEventListener("click",()=>{$("listener-state").scrollIntoView({block:"center"});$("listener-state").focus();});
$("header-db").addEventListener("click",()=>{const el=$("diagnostic-log");el.closest("details").open=true;el.scrollIntoView({block:"center"});el.focus();status("Stockage Firefox local uniquement. Aucune base distante configurée.");});

async function presentation(mode){try{
 if(mode==="restore"){const current=await signalContext();if(current.route.bjbAuto===true){await checkSignalContext(current);await browser.storage.local.set({routes:current.all.map(r=>r===current.route?{...r,bjbAuto:false}:r)});}}
 const c=await signalContext(),markers=mode==="compact"?issuedFor(c.state,c.route):[];
 if(mode==="compact"&&!markers.length)throw Error("Crée d’abord un signal pour ce chat.");
 await checkSignalContext(c);
 const res=await browser.scripting.executeScript({target:{tabId:c.t.id},func:setSignalBadges,args:[c.route.url,markers,mode]});
 const result=res[0]?.result;
 await checkSignalContext(c);
 if(result?.status!=="ok"||!Number.isInteger(result.count))throw Error("Affichage compact indisponible.");
 log(mode==="compact"?"BJB_COMPACT_"+result.count:"BJB_RESTORED");
 status(mode==="restore"?"Affichage original rétabli.":result.count?result.count+" balise(s) compactée(s) — non vérifiées.":"Aucune balise autonome compatible trouvée.");
}catch(e){status(e.message);log("BJB_PRESENTATION_FAILED");}}
$("signal-compact").addEventListener("click",()=>presentation("compact"));
$("signal-restore").addEventListener("click",()=>presentation("restore"));

let lastBjbKey="",lastBjbAutoCode="";
async function refreshBjbAuto(route,t,permitted,seq){
 let code="BJB_AUTO_OFF",state="off",label="BJB/1 : arrêté",events=[];
 if(route?.bjbAuto===true){
 if(!permitted){code="BJB_AUTO_PERMISSION";state="warn";label="BJB/1 : autorisation manquante";}
 else try{
 const data=await browser.tabs.sendMessage(t.id,{type:"BAW_BJB_STATUS"});
 const validCodes=["BJB_AUTO_STARTING","BJB_AUTO_READY","BJB_AUTO_DOM_UNAVAILABLE","BJB_AUTO_DENIED","BJB_AUTO_ERROR","BJB_AUTO_OFF"];
 code=validCodes.includes(data?.code)?data.code:"BJB_AUTO_NO_RECEIVER";
 if(code==="BJB_AUTO_READY"&&Number.isInteger(data.count)&&data.count>=0&&data.count<=100&&Number.isInteger(data.compact)&&data.compact>=0&&data.compact<=data.count){
 state="on";label="BJB/1 : actif · "+data.count+" signal(s), "+data.compact+" compacté(s)";code="BJB_AUTO_READY_MATCH_"+data.count+"_COMPACT_"+data.compact;
 events=Array.isArray(data.events)?data.events.slice(0,100).filter(x=>["TX","OK","BL","VA","JR","PA","RE","SEC"].includes(x?.type)&&/^(A\d{2}|\d{2}|PILOTE|GIT)$/.test(x?.destination)):[];
 }else{state="warn";label="BJB/1 : en attente / non disponible";}
 }catch{code="BJB_AUTO_NO_RECEIVER";state="warn";label="BJB/1 : listener non joignable";}
 }
 if(seq!==refreshSeq)return;
 $("bjb-auto-state").textContent=label;$("bjb-auto-state").dataset.state=state;
 $("bjb-auto-start").disabled=!route||(route.bjbAuto===true&&state==="on");$("bjb-auto-stop").disabled=!route?.bjbAuto;
 const key=JSON.stringify([route?.url,events]);if(key!==lastBjbKey){lastBjbKey=key;const root=$("bjb-auto-events");root.replaceChildren();for(const e of events){const p=document.createElement("p");p.textContent=e.type+" → "+e.destination+" · non vérifié";root.append(p);}}
 if(code!==lastBjbAutoCode){lastBjbAutoCode=code;log(code);}
}
$("bjb-auto-state").addEventListener("click",()=>refreshListener().catch(()=>{}));
$("bjb-auto-start").addEventListener("click",async()=>{try{
 const c=await signalContext();if(!await browser.permissions.request({origins:[host]}))throw Error("Permission refusée.");
 await checkSignalContext(c);const live=await signalContext();await browser.storage.local.set({routes:live.all.map(r=>r===live.route?{...r,bjbAuto:true}:r)});
 try{await browser.scripting.executeScript({target:{tabId:c.t.id},files:["auto-bjb.js"]});}catch{const saved=await signalContext();if(saved.route.url===c.route.url)await browser.storage.local.set({routes:saved.all.map(r=>r===saved.route?{...r,bjbAuto:false}:r)});throw Error("Injection BJB/1 impossible.");}
 status("Surveillance BJB/1 autorisée pour cette conversation.");await refreshListener();
}catch(e){status(e.message);log("BJB_AUTO_ENABLE_FAILED");}});
$("bjb-auto-stop").addEventListener("click",async()=>{try{
 const c=await signalContext();await checkSignalContext(c);await browser.storage.local.set({routes:c.all.map(r=>r===c.route?{...r,bjbAuto:false}:r)});
 await browser.scripting.executeScript({target:{tabId:c.t.id},func:setSignalBadges,args:[c.route.url,[],"restore"]});status("BJB/1 arrêté ; texte original rétabli.");await refreshListener();
}catch(e){status(e.message);log("BJB_AUTO_STOP_FAILED");}});
