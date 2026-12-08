import {projects,addProject,journalUrl,makePrompt} from "./core.mjs";
import {conversationUrl,registerRoute,identifyRoute,findRoute,normalizeRole} from "./routing.mjs";
import {scanLastAssistant} from "./scan.mjs";
const $=id=>document.getElementById(id);
function renderProjects(){const selected=$("project").value;$("project").replaceChildren();for(const [id,p] of Object.entries(projects)){const o=document.createElement("option");o.value=id;o.textContent=p.name;$("project").append(o);}if(Object.hasOwn(projects,selected))$("project").value=selected;}
renderProjects();

function clear(){ $("prompt").value=""; $("copy").disabled=true; $("status").textContent=""; }
for(const id of ["project","role","mode"]) $(id).addEventListener("input",clear);
$("generate").addEventListener("click",()=>{clear();try{$("prompt").value=makePrompt($("project").value,$("role").value.trim().toUpperCase(),$("mode").value);$("copy").disabled=false;$("status").textContent="Consigne préparée, non envoyée.";}catch(e){$("status").textContent=e.message;}});
$("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("prompt").value);$("status").textContent="Copiée. Colle-la dans le projet ChatGPT approprié.";}catch{$("status").textContent="Copie impossible : sélectionne le texte manuellement.";}});
$("journal").addEventListener("click",async()=>{try{await browser.tabs.create({url:journalUrl($("project").value)});}catch{$("status").textContent="Impossible d’ouvrir GitHub.";}});
$("chat").addEventListener("click",async()=>{try{await browser.tabs.create({url:"https://chatgpt.com/"});}catch{$("status").textContent="Impossible d’ouvrir ChatGPT.";}});

let routes=[],currentTab=null;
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
 const t=await active(),i=identity();const prior=identifyRoute(routes,t?.url);const target=findRoute(routes,i.project,i.role);
 if((prior&&(prior.project!==i.project||prior.role!==i.role))||(target&&target.url!==conversationUrl(t?.url))){
  if(!confirm("Remplacer l’association existante ?"))return;
 }
 routes=registerRoute(routes,i.project,i.role,t?.url);await browser.storage.local.set({routes});status("Conversation associée à "+i.role+".");await refreshListener();
}catch(e){status(e.message);}});
$("forget").addEventListener("click",async()=>{try{const i=identity();routes=routes.filter(x=>!(x.project===i.project&&x.role===i.role));await browser.storage.local.set({routes});status("Association oubliée.");await refreshListener();}catch(e){status(e.message);}});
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
 $("handoffs").replaceChildren();const t=await active();if(!conversationUrl(t?.url))throw new Error("Ouvre une conversation ChatGPT.");
 const sender=identifyRoute(routes,t.url);if(!sender)throw new Error("Associe d’abord cette conversation à son agent.");
 const result=await browser.scripting.executeScript({target:{tabId:t.id},func:scanLastAssistant});
 const data=result[0]?.result;if(data?.status!=="ok")throw new Error("Dernier message non détectable : interface ChatGPT possiblement modifiée.");
 if(!data.roles.length){status("Aucune transmission explicite détectée.");return;}
 for(const role of data.roles){const btn=document.createElement("button");btn.textContent="Transmission proposée → "+role;btn.addEventListener("click",()=>openAgent(sender.project,role).catch(e=>status(e.message)));$("handoffs").append(btn);}
 status("Destinataires détectés. Aucun message ni journal transmis automatiquement.");
}catch(e){status(e.message);}});

const host="https://chatgpt.com/*";
async function refreshListener(){
 const t=await active(),saved=await browser.storage.local.get("routes");currentTab=t;routes=Array.isArray(saved.routes)?saved.routes:[];
 const route=identifyRoute(routes,t?.url);let label="Arrêté — conversation non autorisée",kind="off";
 if(route?.listener===true){if(!await browser.permissions.contains({origins:[host]})){label="Permission Firefox manquante";kind="warn";}
 else{try{const data=await browser.tabs.sendMessage(t.id,{type:"BAW_STATUS"});if(data?.status==="active"){label="Actif — "+data.roles.length+" destinataire(s) distinct(s)";kind="on";}else{label="En attente / interface non détectée";kind="warn";}}catch{label="En attente — recharge la conversation si nécessaire";kind="warn";}}}
 $("listener-state").textContent=label;$("listener-state").dataset.state=kind;
}
$("listener-state").addEventListener("click",()=>refreshListener().catch(()=>status("Diagnostic indisponible.")));
$("listen").addEventListener("click",async()=>{try{
 const t=currentTab,route=identifyRoute(routes,t?.url);if(!route||t.incognito)throw new Error("Associe une conversation hors navigation privée.");
 if(!await browser.permissions.request({origins:[host]})){status("Permission refusée. Détection manuelle toujours possible.");return;}
 const saved=await browser.storage.local.get("routes");routes=Array.isArray(saved.routes)?saved.routes:[];
 const live=await active();if(live?.id!==t.id||conversationUrl(live.url)!==route.url)throw new Error("Conversation modifiée.");
 const current=identifyRoute(routes,t.url);if(!current||current.project!==route.project||current.role!==route.role)throw new Error("Association modifiée.");
 routes=routes.map(r=>r===current?{...r,listener:true}:r);await browser.storage.local.set({routes});
 await browser.scripting.executeScript({target:{tabId:t.id},files:["auto-listener.js"]});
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
 const saved=await browser.storage.local.get("profiles");await browser.storage.local.set({profiles:{...(saved.profiles||{}),[id]:p}});renderProjects();$("project").value=id;status("Profil local ajouté.");
}catch(e){status(e.message);}});
