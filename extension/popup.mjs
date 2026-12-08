import {projects,addProject,updateProject,journalUrl,makePrompt} from "./core.mjs";
import {conversationUrl,registerRoute,identifyRoute,findRoute,normalizeRole,registerRouteSafely} from "./routing.mjs";
import {scanLastAssistant,probeStructure,probeSelection} from "./scan.mjs";
import {issueSignal,issuedFor,parseSignal} from "./protocol.mjs";
import {scanIssuedSignals} from "./signal-scan.mjs";
import {setSignalBadges} from "./signal-badges.mjs";
import {projectHomeUrl, githubOrigin, mandatesUrl, readGitAgents, linkNewConversation, hasOpeningMessage} from "./git-agents.mjs";
import {normalizeToken,readAccount,listRepos,checkProfile} from "./git-account.mjs";
import {enableBjb} from "./bjb-enable.mjs";
const $=id=>document.getElementById(id);
function applyTheme(value) {
 const theme=["auto","light","dark"].includes(value)?value:"auto";
 document.documentElement.dataset.theme=theme;
 $("theme-choice").value=theme;
}
let themeEdited=false;
$("theme-choice").addEventListener("change",()=>{
 themeEdited=true;
 const theme=$("theme-choice").value;applyTheme(theme);
 browser.storage.local.set({appearance:theme}).catch(()=>status("Préférence d’apparence non enregistrée."));
});
browser.storage.local.get("appearance").then(saved=>{if(!themeEdited) applyTheme(saved.appearance);}).catch(()=>{});

function renderProjects() {
 for (const id of ["project", "git-project"]) {
  const select = $(id);
  const selected = select.value;
  select.replaceChildren(new Option("— Choisir un projet —",""));
  for (const [value, profile] of Object.entries(projects)) {
   select.add(new Option(profile.name, value));
  }
  if (Object.hasOwn(projects, selected)) select.value = selected; else select.value="";
 }
}
renderProjects();

$("project").addEventListener("change",()=>{ $("git-project").value=$("project").value; renderOnboarding(); browser.storage.local.set({selectedProject:$("project").value}).catch(()=>status("Sélection non enregistrée.")); clear(); renderAgents(); refreshListener().catch(()=>{}); refreshGitPanel().catch(()=>{}); });
function clear(){ $("prompt").value=""; $("copy").disabled=true; }
for(const id of ["role","mode"]) $(id).addEventListener("input",()=>{clear();renderAgents();});
$("generate").addEventListener("click",()=>{clear();try{$("prompt").value=makePrompt($("project").value,$("role").value.trim().toUpperCase(),$("mode").value);$("copy").disabled=false;$("status").textContent="Consigne préparée, non envoyée.";}catch(e){$("status").textContent=e.message;}});
$("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("prompt").value);$("status").textContent="Copiée. Colle-la dans le projet ChatGPT approprié.";}catch{$("status").textContent="Copie impossible : sélectionne le texte manuellement.";}});
$("journal").addEventListener("click",async()=>{try{await browser.tabs.create({url:journalUrl($("project").value)});}catch{$("status").textContent="Impossible d’ouvrir GitHub.";}});

let routes=[],gitRegistry={},currentTab=null,contextKey="",handoffKey="",refreshSeq=0,manualResult=false;
const logEntries=[];let lastLog="",lastAutoCode="";
function log(code){if(!/^[A-Z_0-9]+$/.test(code)||code===lastLog)return;lastLog=code;logEntries.push(new Date().toISOString()+" "+code);if(logEntries.length>180)logEntries.shift();$("diagnostic-log").value=logEntries.join("\n");}
$("copy-log").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("diagnostic-log").value);status("Journal technique copié (aucune URL ni texte de conversation).");}catch{status("Copie impossible.");}});
$("clear-log").addEventListener("click",()=>{logEntries.length=0;lastLog="";$("diagnostic-log").value="";});
const status=s=>$("status").textContent=s;
async function active(){return (await browser.tabs.query({active:true,currentWindow:true}))[0];}
function identity(){return {project:$("project").value,role:normalizeRole($("role").value)};}
function managedIdentity(){return {project:$("project").value,role:normalizeRole($("manage-role").value)};}
async function boot(){
  const saved=await browser.storage.local.get(["routes","profiles","selectedProject","verifiedProjects","gitAgents"]);verifiedProjects=saved.verifiedProjects||{};gitRegistry=saved.gitAgents||{};routes=Array.isArray(saved.routes)?saved.routes:[];
  for(const [id,p] of Object.entries(saved.profiles||{})){try{addProject(id,p);}catch{/* invalid saved profile ignored */}}renderProjects();
  const t=await active();currentTab=t;const match=identifyRoute(routes,t?.url);
  if(Object.hasOwn(projects,saved.selectedProject)) $("project").value=saved.selectedProject; else if(match) $("project").value=match.project; $("git-project").value=$("project").value; if(match){$("role").value=match.role;status("Agent reconnu : "+match.role);} renderAgents(); renderOnboarding(); await refreshGitPanel(); if(!$("project").value)setView("git");
}
boot().then(refreshListener).catch(()=>status("Registre indisponible."));
$("associate").addEventListener("click", async () => {
 try {
  const tab = await active();
  const url = conversationUrl(tab?.url);
  const {project, role} = managedIdentity();
  if(!await currentAiTarget(project))throw Error("Choisis un projet ChatGPT dans IA.");
  if (tab?.incognito || !url) throw new Error("Ouvre la conversation à associer dans une fenêtre normale.");
  await navigator.locks.request("baw-agent-drafts", async () => {
   const {routes: current = [], gitAgents = {}} = await browser.storage.local.get(["routes", "gitAgents"]);
   if (!gitAgents[project]?.some(agent => agent.role === role)) {
    throw new Error("Déclare cet agent dans Git puis actualise le projet.");
   }
   const prior = identifyRoute(current, url);
   const target = findRoute(current, project, role);
   const conflicts = [];
   if (prior && (prior.project !== project || prior.role !== role)) conflicts.push(routeTitle(prior));
   if (target && target.url !== url) conflicts.push(routeTitle(target));
   if (conflicts.length) throw new Error("Association déjà existante : "+conflicts.join(", ")+". Ouvre un autre chat ou oublie explicitement le lien dans Agents.");
   const live = await active();
   if (live?.id !== tab.id || conversationUrl(live.url) !== url) throw new Error("Conversation modifiée.");
   const {routes: latest = []} = await browser.storage.local.get("routes");
   if (JSON.stringify(latest) !== JSON.stringify(current)) throw new Error("Les associations ont changé. Réessaie.");
   await browser.storage.local.set({routes: registerRouteSafely(latest, project, role, url)});
   status("Conversation associée à " + role + ".");
  });
  await refreshListener();
 } catch (e) {
  status(e.message);
 }
});

$("forget").addEventListener("click", async () => {
 try {
  const {project, role} = managedIdentity();
  if (!confirm("Oublier explicitement le lien de "+role+" ? Les balises liées pourront devenir invalides.")) return;
  await navigator.locks.request("baw-agent-drafts", async () => {
   const {routes: current = []} = await browser.storage.local.get("routes");
   await browser.storage.local.set({routes: current.filter(route => route.project !== project || route.role !== role)});
  });
  status("Association oubliée.");
  await refreshListener();
 } catch (e) {
  status(e.message);
 }
});

async function openAgent(project,role){
 const target=findRoute(routes,project,role);if(!target){status("Agent "+role+" non associé : ouvre sa conversation et associe-la.");return;}
 if(!conversationUrl(target.url)){status("Adresse invalide.");return;}
 // Optional tabs permission is requested only on explicit navigation.
 let allowed=false;try{allowed=await browser.permissions.request({permissions:["tabs"]});}catch{/* fallback opens a new tab */}
 if(allowed){const tabs=await browser.tabs.query({url:"https://chatgpt.com/*"});const hit=tabs.find(t=>conversationUrl(t.url)===target.url);
 if(hit&&!hit.incognito){await browser.windows.update(hit.windowId,{focused:true});await browser.tabs.update(hit.id,{active:true});return;}}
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
function agentTitle({role, label}) {
 return label ? role + " — " + label : role;
}
function routeTitle(route) {
 return agentTitle(gitRegistry[route.project]?.find(agent => agent.role === route.role) || route);
}
$("copy-title").addEventListener("click", async () => {
 try {
  await navigator.clipboard.writeText($("copy-title").value);
  status("Titre copié. Utilise Renommer dans le menu de la conversation ChatGPT.");
 } catch {
  status("Impossible de copier le titre.");
 }
});
let activeView="main";
const viewHistory=[];
function toggleConfig(view){
 if(activeView===view){setView(viewHistory.pop() || "main",true);return;}
 setView(view);
}
function setView(view,returning=false) {
 if(!returning && view!==activeView){
  if(view==="git" || view==="settings")viewHistory.push(activeView);
  else viewHistory.length=0;
 }
 if(activeView!==view)status("");
 activeView=view;
 paintGitHeader();
 $("setup-notice").hidden=view!=="main";
 for (const name of ["main", "ai", "transmissions", "settings","git"]) {
  $(name + "-panel").hidden = name !== view;
  const control=name==="git"?$("header-git"):name==="ai"?$("header-chat"):$(name+"-view");
  control.setAttribute(name==="settings"?"aria-expanded":"aria-pressed",String(name===view));
 }
 if(view==="git")refreshGitPanel().catch(()=>{});

 $("header-listener-row").hidden=view==="git" || view==="ai";
 if (view === "ai") {
  $("ai-agents").hidden=true;
  $("ai-project-step").hidden=true;
  $("ai-heading").focus();
  refreshChatState().then(renderManagement).catch(e => status(e.message));
 }
}
$("main-view").addEventListener("click", () => setView("main"));
$("transmissions-view").addEventListener("click", () => setView("transmissions"));
$("settings-view").addEventListener("click", () => toggleConfig("settings"));
function showSettings(group){if(activeView!=="settings")setView("settings");if(group)$(group).open=true;}
for(const group of document.querySelectorAll(".settings-group"))group.addEventListener("toggle",()=>{if(group.open)for(const other of document.querySelectorAll(".settings-group"))if(other!==group)other.open=false;});

async function renderManagement() {
 const project = $("project").value;
 const [{gitAgents = {}, routes: current = []}, {agentDrafts = {}}, tab] = await Promise.all([
  browser.storage.local.get(["gitAgents", "routes"]),
  browser.storage.session.get("agentDrafts"),
  active()
 ]);
 const agents = gitAgents[project] || [];
 if (project !== $("project").value) return;
 const activeDraft = agentDrafts[tab?.id];
 const activeRoute = !tab?.incognito ? identifyRoute(current, tab?.url) : null;
 const titledAgent = activeRoute?.project === project && agents.find(agent => agent.role === activeRoute.role);
 $("copy-title").hidden = !titledAgent;
 $("copy-title").value = titledAgent ? agentTitle(titledAgent) : "";
 $("copy-opening").hidden = !sameTarget(activeDraft,aiTarget) || activeDraft.project!==project || tab.incognito;
 const selected = $("manage-role").value;
 $("manage-role").replaceChildren(...agents.map(({role, label}) => new Option(agentTitle({role, label}), role)));
 if (agents.some(agent => agent.role === selected)) $("manage-role").value = selected;
 const root = $("managed-agents");
 root.replaceChildren();
 for (const {role, label} of agents) {
  const route = findRoute(current, project, role);
  const tabId = Object.keys(agentDrafts).find(id => agentDrafts[id].project === project && agentDrafts[id].role === role && sameTarget(agentDrafts[id],aiTarget));
  const button = document.createElement("button");
  button.className = "secondary";
  button.textContent = agentTitle({role, label}) + " · " + (route ? "Ouvrir" : tabId ? "Ouvrir l’onglet préparé" : "À préparer");
  button.disabled = !route && !tabId;
  button.addEventListener("click", () => {
   const action = route ? openAgent(project, role) : browser.tabs.update(Number(tabId), {active: true});
   action.catch(() => status("Onglet fermé. Relance la préparation depuis IA."));
  });
  root.append(button);
 }
}

$("edit-agents").addEventListener("click", () => {
 const profile = projects[$("project").value];
 if(!profile){status("Choisis un projet dans Git.");return;}
 browser.tabs.create({url: mandatesUrl(profile)}).catch(e => status(e.message));
});

$("activate-project").addEventListener("click", async () => {
 const button = $("activate-project");
 const project = $("project").value;
 button.disabled = true;
 try {
  if (!await browser.permissions.request({origins: [githubOrigin, host]})) {
   throw new Error("Autorise GitHub et ChatGPT pour préparer les conversations.");
  }
  if ((await active())?.incognito) throw new Error("Ouvre le Bridge dans une fenêtre normale.");
  if(!projects[project])throw Error("Choisis un projet dans Git.");
  const target=await currentAiTarget(project);
  if(!target || !await hasChatTab())throw Error("Confirme le compte puis choisis le projet ChatGPT.");
  const agents = await readGitAgents(projects[project],fetch,(await browser.storage.session.get("gitToken")).gitToken||"");
  await navigator.locks.request("baw-agent-drafts", async () => {
   const {gitAgents = {}, routes: current = []} = await browser.storage.local.get(["gitAgents", "routes"]);
   const {agentDrafts = {}} = await browser.storage.session.get("agentDrafts");
   const tabs = await browser.tabs.query({});
   const openIds = new Set(tabs.map(tab => String(tab.id)));
   for (const id of Object.keys(agentDrafts)) {
    const draft = agentDrafts[id];
    if (!openIds.has(id) || (draft.project === project && (!sameTarget(draft,target) || !agents.some(agent => agent.role === draft.role)))) delete agentDrafts[id];
   }
   await browser.storage.local.set({gitAgents: {...gitAgents, [project]: agents}});
   await browser.storage.session.set({agentDrafts});
   let prepared=0;
   for (const agent of agents) {
    const {role} = agent;
    if (findRoute(current, project, role) || Object.values(agentDrafts).some(draft => draft.project === project && draft.role === role)) continue;
    const liveTarget=await currentAiTarget(project);
    if(project!==$("project").value || !liveTarget || liveTarget.session!==target.session || liveTarget.url!==target.url)throw Error("La sélection a changé. Relance la synchronisation.");
    const message = `${agentTitle(agent)}. ${makePrompt(project,role,"resume")} Référence ${crypto.randomUUID()}.`;
    const tab = await browser.tabs.create({url: target.url, active: false});
    agentDrafts[tab.id] = {project, role, message, home:target.url, session:target.session};
    prepared++;
    await browser.storage.session.set({agentDrafts});
   }
   status(prepared ? prepared+" onglet(s) préparé(s) dans le projet ChatGPT." : "Agents synchronisés. Aucun nouvel onglet à préparer.");
  });
 } catch (e) {
  status(e.message);
 } finally {
  button.disabled = false;
  await renderManagement().catch(e => status(e.message));
 }
});

$("copy-opening").addEventListener("click", async () => {
 try {
  const tab = await active();
  const {agentDrafts = {}} = await browser.storage.session.get("agentDrafts");
  const draft = agentDrafts[tab?.id];
  if (!draft || draft.project!==$("project").value || !sameTarget(draft,await currentAiTarget(draft.project)) || tab.incognito) throw new Error("Ouvre l’onglet préparé pour cet agent.");
  await navigator.clipboard.writeText(draft.message);
  status("Consigne copiée. Colle-la dans cet onglet, puis envoie-la pour démarrer la mission et associer la conversation.");
 } catch (e) {
  status(e.message);
 }
});

async function completeDraft(tab, url) {
 const {agentDrafts = {}} = await browser.storage.session.get("agentDrafts");
 const draft = agentDrafts[tab.id];
 if (!draft || !sameTarget(draft,await currentAiTarget(draft.project))) return;
 const [result] = await browser.scripting.executeScript({
  target: {tabId: tab.id}, func: hasOpeningMessage, args: [url, draft.message]
 });
 if (result?.result !== true) return;
 await navigator.locks.request("baw-agent-drafts", async () => {
  const {agentDrafts: pending = {}} = await browser.storage.session.get("agentDrafts");
  if (!sameTarget(draft,await currentAiTarget(draft.project)))return;
  if (pending[tab.id]?.message !== draft.message || conversationUrl((await browser.tabs.get(tab.id)).url) !== url) return;
  const {gitAgents = {}, routes: current = []} = await browser.storage.local.get(["gitAgents", "routes"]);
  if (!gitAgents[draft.project]?.some(agent => agent.role === draft.role)) return;
  const next = linkNewConversation(current, draft, url);
  if (next === current) return;
  await browser.storage.local.set({routes: next});
  delete pending[tab.id];
  await browser.storage.session.set({agentDrafts: pending});
  status("Conversation associée à " + draft.role + ".");
 });
}

$("open-pilot").addEventListener("click", () => openAgent($("project").value, "A00").catch(e => status(e.message)));
function renderAgents(){
 renderOnboarding();
 const project = $("project").value;
 const pilot = findRoute(routes, project, "A00");
 const agents=gitRegistry[project]||[];
 const count=agents.filter(agent=>findRoute(routes,project,agent.role)).length;
 $("workspace-agent-state").textContent=agents.length?count+" / "+agents.length+" · "+(count===1?"agent associé":"agents associés"):"Agents à lire depuis Git";
 $("workspace-configure-agents").textContent=count===agents.length&&count?"Gérer les agents":"Configurer les agents";
 $("open-pilot").hidden = !pilot;
 if (pilot) $("open-pilot").textContent = "Ouvrir " + routeTitle(pilot);
 for(const root of [$("agent-list"),$("workspace-agents")]){root.replaceChildren();const list=routes.filter(r=>r.project===$("project").value && (!gitRegistry[r.project] || gitRegistry[r.project].some(agent=>agent.role===r.role)));if(!list.length){const p=document.createElement("p");p.textContent="Aucun agent associé à ce projet.";root.append(p);}
 for(const r of list){const b=document.createElement("button");b.textContent=routeTitle(r)+" · Ouvrir la conversation";b.addEventListener("click",()=>openAgent(r.project,r.role).catch(e=>status(e.message)));root.append(b);}}}
function renderHandoffs(route,roles,manual=false){const key=JSON.stringify([route?.url,roles,manual]);if(key===handoffKey)return;handoffKey=key;const root=$("handoffs");root.replaceChildren();
 if(!route||!roles.length){const p=document.createElement("p");p.textContent=manual?"Lecture réussie : aucun destinataire détecté.":"Aucune transmission affichée.";root.append(p);return;}
 for(const role of roles){const b=document.createElement("button");b.textContent="→ "+role+" · Transmission proposée";b.addEventListener("click",()=>openAgent(route.project,role).catch(e=>status(e.message)));root.append(b);}}
$("grant-host").addEventListener("click",async()=>{try{const ok=await browser.permissions.request({origins:[host]});status(ok?"Accès autorisé. Le listener reste désactivé sans accord par conversation.":"Accès refusé.");await refreshListener();}catch(e){status(e.message);}});
async function refreshListener(){
 const seq=++refreshSeq;let t,saved;try{saved=await browser.storage.local.get(["routes","profiles","gitAgents"]);}catch{if(seq===refreshSeq){setHeader(null,"off","État indisponible",false);log("HEADER_STORAGE_UNAVAILABLE");}return;}try{t=await active();}catch{if(seq===refreshSeq){setHeader(null,"warn","Onglet indisponible",true);log("HEADER_TAB_UNAVAILABLE");}return;}if(seq!==refreshSeq)return;
 currentTab=t;routes=Array.isArray(saved.routes)?saved.routes:[];
 if (JSON.stringify(gitRegistry) !== JSON.stringify(saved.gitAgents || {})) {
  gitRegistry = saved.gitAgents || {};
  renderAgents();
 }
 for(const [id,p] of Object.entries(saved.profiles||{})){if(!Object.hasOwn(projects,id)){try{addProject(id,p);renderProjects();}catch{}}}
 const url=conversationUrl(t?.url),route=!t?.incognito?identifyRoute(routes,url):null;
 const key=JSON.stringify([t?.id,url,route?.project,route?.role,route?.listener===true,route?.bjbAuto===true]);if(key!==contextKey){contextKey=key;manualResult=false;$("signal-marker").value="";$("signal-copy").disabled=true;$("signal-results").replaceChildren();clear();handoffKey="";renderHandoffs(null,[]);if(route&&Object.hasOwn(projects,route.project)){$("role").value=route.role;}renderAgents();}
 const permitted=await browser.permissions.contains({origins:[host]});if(seq!==refreshSeq)return;
 if (url && !route && !t.incognito && permitted) await completeDraft(t, url).catch(() => {});
 if (seq!==refreshSeq) return;
 if (!$("ai-panel").hidden) await renderManagement().catch(() => {});
 if (seq!==refreshSeq) return;
 $("grant-host").hidden=permitted;
 $("tab-context").textContent=t?.incognito?"Navigation privée exclue":route?"Agent actif : "+routeTitle(route):url?"Conversation non associée":"Onglet non reconnu — ouvrir ChatGPT ou autoriser l’accès";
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

let savingProject=false;
async function saveProject(){
 if(savingProject)return;
 savingProject=true;
 $("add-project").disabled=true;
 $("git-choose-repo").disabled=true;
 try{
 const form={name:$("new-name").value,repo:$("new-repo").value.trim(),branch:$("new-branch").value.trim(),journal:$("new-journal").value,pilot:$("new-pilot").value,rules:$("new-rules").value};
 const existing=Object.entries(projects).find(([id,p])=>p.repo.toLowerCase()===form.repo.toLowerCase()&&p.branch===form.branch);
 const id=editingProject||existing?.[0]||crypto.randomUUID();
 if(editingProject&&(projects[id].repo!==form.repo||projects[id].branch!==form.branch))throw Error("Pour un autre dépôt ou une autre branche, crée un nouveau projet.");
 if(!await browser.permissions.request({origins:[githubOrigin]}))throw Error("Autorisation GitHub refusée. Aucun projet enregistré.");
 const token=(await browser.storage.session.get("gitToken")).gitToken||"";
 const checks=await checkProfile(form,token);
 await rememberGitCheck(id,form,token,checks.every(c=>c.ok));
 renderChecks(checks);
 if(checks.some(x=>!x.ok)){projectFeedback("Import impossible. Vérifie les fichiers signalés plus bas ou corrige les réglages manuels.");$("project-config").open=true;return;}
 if(id==="demo"){await storeVerifiedProject(id,projects[id]);continueToAi(id);projectFeedback("Le projet de démonstration est prêt.");return;}
 const p=editingProject||existing?updateProject(id,form):addProject(id,form);
 await storeVerifiedProject(id,p,true);renderProjects();editingProject=null;$("project-config").open=false;continueToAi(id);
}catch(e){projectFeedback(e.message);}
 finally{
  savingProject=false;
  $("add-project").disabled=false;
  $("git-choose-repo").disabled=$("git-repos").disabled||!$("git-repos").value;
 }
}
$("add-project").addEventListener("click",saveProject);

// A sidebar lives across tab changes; never reuse an old tab context.
const update=()=>refreshListener().catch(()=>{});
browser.tabs.onActivated.addListener(update);
browser.tabs.onUpdated.addListener((id,change)=>{if(id===currentTab?.id&&(change.url||change.status==="complete"))update();});
browser.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&(changes.routes||changes.profiles||changes.gitAgents)){update();renderAgents();}});
browser.storage.onChanged.addListener((changes,area)=>{
 if(area==="session" && Object.keys(changes).some(key=>key.startsWith("chatSession") || key===targetKey($("project").value)))refreshChatTabState();
});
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

let headerTokenRegistry={tokens:[],activeId:null};
const gitEvidence=new Map();
function evidenceKey(item,id){return "gitCheck."+item.id+"."+id;}
async function rememberGitCheck(id,profile,token,ok){
 if(!token)return;
 const {tokens}=await tokenRegistry();
 const item=tokens.find(entry=>entry.token===token);
 if(!item)return;
 const key=evidenceKey(item,id);
 const check={profile:JSON.stringify(profile),ok,checkedAt:Date.now()};
 await browser.storage.session.set({[key]:check});
 gitEvidence.set(key,check);
 paintGitHeader();
}
function paintGitHeader(){
 const id=$("project").value,profile=projects[id];
 const item=headerTokenRegistry.tokens.find(t=>t.id===headerTokenRegistry.activeId);
 const check=item && gitEvidence.get(evidenceKey(item,id));
 const checked=!!check && check.profile===JSON.stringify(profile);
 const expired=item?.account?.expiresAt && item.account.expiresAt<=Date.now();
 const rejected=item?.account?.rejected;
 const compatibility=item && tokenCompatibility(item,profile);
 let state="off",result=profile?"Mode public · sans jeton":"Choisir un projet";
 if(item){
  if(expired || rejected){state="error";result=expired?"Jeton expiré":"Jeton refusé";}
  else if(!profile){state="warn";result="Jeton actif · choisir un projet";}
  else if(checked && !check.ok){state="error";result="Jeton actif · contrôle du projet en échec";}
  else if(isProjectVerified(id) && (checked || compatibility==="compatible")){state="on";result="Jeton actif · projet vérifié";}
  else {state="warn";result=compatibility==="unlisted"?"Jeton actif · dépôt non listé":"Jeton actif · projet à vérifier";}
 }else if(profile && isProjectVerified(id)){result="Fichiers vérifiés · sans jeton";}
 const button=$("header-git");
 button.dataset.state=state;
 $("header-git-state").textContent=item?"@"+item.account.login+" · "+item.label+" · "+result:result;
 const detail=[profile ? profile.repo+" · "+profile.branch : "Aucun projet sélectionné",
  item ? "Compte @"+item.account.login+" · jeton "+item.label : "Aucun jeton actif",
  result,checked?"Dernier contrôle des fichiers le "+connectionDate.format(check.checkedAt):"",
  activeView==="git"?"Cliquer pour fermer la configuration GitHub.":"Cliquer pour ouvrir la configuration GitHub."].filter(Boolean).join("\n");
 $("git-tip").textContent=detail;
}
function setHeader(route,kind,label,storageOk){
 const selected=projects[$("project").value];
 const linked=route&&route.project===$("project").value;
 const readyGit=isProjectVerified($("project").value);
 const associated=selected&&routes.some(r=>r.project===$("project").value);
 $("header-project").textContent=selected?selected.name:"Aucun projet actif";
 $("header-agent").textContent=linked?routeTitle(route):route?"Chat d’un autre projet":"—";
 paintGitHeader();
 $("header-chat-state").textContent=!selected?"Choisir un projet Git":!chatConfirmed?"Compte à confirmer":!aiTarget?"Projet ChatGPT à choisir":linked?"Agent associé":associated?"Chats associés":"Agents à configurer";
 $("header-chat").dataset.state=chatConfirmed && aiTarget && associated?"on":selected?"warn":"off";
 $("workspace-readiness").textContent=!selected?"Choisis un projet.":!isProjectVerified($("project").value)?"Git : vérification à effectuer.":!linked?(associated?"Ouvre une conversation associée ci-dessous.":"Configure les conversations des agents ci-dessous."):kind!=="on"?"IA : active la surveillance si souhaitée.":"Git vérifié · IA active.";

 $("chat-tip").textContent=selected ? [$("header-chat-state").textContent,selected.name,
  chatConfirmed ? $("chat-session-state").textContent : "Confirme le compte que tu utilises dans Firefox.",
  aiTarget?"Projet ChatGPT : "+aiTarget.label:"", "Cliquer pour ouvrir la configuration IA."].filter(Boolean).join("\n")
  : "Choisis d’abord le projet Git. Cliquer pour ouvrir la configuration GitHub.";
 $("db-tip").textContent=storageOk?"Stockage local Firefox disponible. Cliquer pour ouvrir le journal technique.":"Stockage local indisponible. Cliquer pour consulter le diagnostic.";
 $("header-db").dataset.state=storageOk?"off":"error";$("header-db-state").textContent=storageOk?"Non configurée":"Erreur stockage local";
 if(!selected){setupAction="git";$("setup-message").textContent="1 · Configure GitHub et choisis ton projet.";$("setup-next").textContent="Configurer Git";}
 else if(!associated&&!aiTarget){setupAction="ai";$("setup-message").textContent="Configure le compte et le projet ChatGPT.";$("setup-next").textContent="Continuer vers IA";}
 else if(!linked&&associated){setupAction="main";$("setup-message").textContent="Les conversations associées sont accessibles depuis l’espace de travail.";$("setup-next").textContent="Espace de travail";}
 else if(!linked){setupAction="ai";$("setup-message").textContent="Associe une conversation existante ou prépare les chats depuis les mandats Git.";$("setup-next").textContent="Gérer les agents";}
 else if(kind!=="on"){setupAction="settings";$("setup-message").textContent="Agent associé · surveillance à activer si souhaitée.";$("setup-next").textContent="Surveillance";}
 else{setupAction="main";$("setup-message").textContent="Git vérifié · agent actif · mode local.";$("setup-next").textContent="Espace de travail";}
 $("setup-notice").dataset.ready=String(!!readyGit&&!!linked&&kind==="on");
 $("header-listener-light").dataset.state=kind;$("header-listener-state").textContent="Listener : "+label;
}
$("header-git").addEventListener("click",()=>toggleConfig("git"));
$("start-git").addEventListener("click",()=>setView("git"));
$("header-chat").addEventListener("click",()=>setView(projects[$("project").value]?"ai":"git"));
$("header-db").addEventListener("click",()=>{showSettings("diagnostics-group");const el=$("diagnostic-log");el.closest("details").open=true;el.scrollIntoView({block:"center"});el.focus();status("Stockage Firefox local uniquement. Aucune base distante configurée.");});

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
 // All context here is synchronous; enableBjb requests permission before its first await.
 const tab=currentTab,route=identifyRoute(routes,tab?.url);
 await enableBjb({api:browser,tab,route,log});
 status("Surveillance BJB/1 autorisée pour cette conversation.");await refreshListener();
}catch(e){status(e.message);log("BJB_AUTO_ENABLE_FAILED");}});
$("bjb-auto-stop").addEventListener("click",async()=>{try{
 const c=await signalContext();await checkSignalContext(c);await browser.storage.local.set({routes:c.all.map(r=>r===c.route?{...r,bjbAuto:false}:r)});
 await browser.scripting.executeScript({target:{tabId:c.t.id},func:setSignalBadges,args:[c.route.url,[],"restore"]});status("BJB/1 arrêté ; texte original rétabli.");await refreshListener();
}catch(e){status(e.message);log("BJB_AUTO_STOP_FAILED");}});

let editingProject=null,verifiedProjects={},availableRepos=[],chatConfirmed=false,setupAction="git";
let reposRequested=false,reposRequestId=0;
const projectFeedback=message=>{$("git-repo-feedback").textContent=message;};
function renderOnboarding(){
 const has=Object.hasOwn(projects,$("project").value);
 $("first-run").hidden=has;$("workspace-project").hidden=!has;$("workspace-links").hidden=!has;
 $("journal").disabled=!has;$("transmissions-view").disabled=!has;
}
function gitFeedback(message){$("git-feedback").textContent=message;}
function continueToAi(id){
 if(!Object.hasOwn(projects,id))throw Error("Choisis un projet.");
 $("project").value=id;
 $("project").dispatchEvent(new Event("change"));
 setView("ai");
}
const connectionDate=new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeStyle:"short"});
const gitTokenForm="https://github.com/settings/personal-access-tokens/new";
async function hasChatTab(){
 if(!await browser.permissions.contains({origins:[host]}))return false;
 return (await browser.tabs.query({url:host})).some(t=>!t.incognito);
}
let aiTarget=null,aiStageKey="",chatRefresh=0;
function targetKey(project){return "aiTarget."+project;}
async function currentAiTarget(project){
 const key=targetKey(project);
 const session=await browser.storage.session.get([key,"chatSessionConfirmed","chatSessionLabel","chatSessionId"]);
 const target=session[key];
 if(session.chatSessionConfirmed && session.chatSessionId && target && target.session===session.chatSessionId && projectHomeUrl(target.url)===target.url)return target;
 return null;
}
function sameTarget(draft,target){
 return !!target && draft?.session===target.session && draft?.home===target.url;
}
async function refreshChatState(){
 const seq=++chatRefresh,project=$("project").value;
 const target=await currentAiTarget(project);
 const {chatSessionConfirmed,chatSessionLabel}=await browser.storage.session.get(["chatSessionConfirmed","chatSessionLabel"]);
 const open=await hasChatTab();
 if(seq!==chatRefresh || project!==$("project").value)return;
 chatConfirmed=open&&chatSessionConfirmed===true;
 aiTarget=chatConfirmed?target:null;
 $("ai-context").textContent=projects[project]?.name||"Choisis un projet Git.";
 $("ai-agents").hidden=!aiTarget;
 $("ai-project-step").hidden=!chatConfirmed;
 $("ai-session-summary").textContent="1. Compte ChatGPT"+(chatConfirmed?" · "+(chatSessionLabel||"Session confirmée"):"");
 $("ai-project-summary").textContent="2. Projet ChatGPT"+(aiTarget?" · "+aiTarget.label:"");
 const stageKey=JSON.stringify([project,chatConfirmed,aiTarget?.url,chatSessionLabel]);
 if(stageKey!==aiStageKey){
  aiStageKey=stageKey;
  $("ai-session").open=!chatConfirmed;
  $("ai-project-step").open=chatConfirmed&&!aiTarget;
  $("ai-project-state").textContent="";
 }
 const chatSessionName=chatSessionConfirmed?(chatSessionLabel||"Session sans nom"):"";
 const state=$("chat-session-state");
 state.dataset.state=chatConfirmed?"on":"warn";
 state.textContent=(chatSessionName?chatSessionName+" · ":"")+
  (chatConfirmed?"Connexion confirmée par toi":open?"Onglet ouvert · connexion à confirmer":chatSessionConfirmed?"Aucun onglet ChatGPT ouvert":"Ouvre ChatGPT puis confirme ta connexion");
 $("chat-clear").hidden=!chatSessionConfirmed;
}
let tokenNameEdited=false,tokenOperation=false,gitFormInitialized=false;
async function tokenRegistry(){
 const saved=await browser.storage.session.get(["gitTokens","gitActiveTokenId","gitToken","gitAccount","gitTokenName"]);
 const tokens=Array.isArray(saved.gitTokens)?saved.gitTokens:[];
 if(saved.gitToken&&saved.gitAccount&&!tokens.some(t=>t.token===saved.gitToken)){
  const item={id:crypto.randomUUID(),label:saved.gitTokenName||"Jeton GitHub existant",token:saved.gitToken,account:saved.gitAccount};
  tokens.push(item);await browser.storage.session.set({gitTokens:tokens,gitActiveTokenId:item.id});return {tokens,activeId:item.id};
 }
 return {tokens,activeId:saved.gitActiveTokenId||null};
}
async function setTokenRegistry(tokens,activeId){
 const active=tokens.find(t=>t.id===activeId);
 if(active)await browser.storage.session.set({gitTokens:tokens,gitActiveTokenId:active.id,gitToken:active.token,gitAccount:active.account});
 else{await browser.storage.session.remove(["gitToken","gitAccount","gitActiveTokenId"]);await browser.storage.session.set({gitTokens:tokens});}
}
function tokenCompatibility(item,profile){
 if(!profile?.repo||!item.access)return "unknown";
 if(item.access.repos.some(repo=>repo.toLowerCase()===profile.repo.toLowerCase()))return "compatible";
 return item.access.truncated?"unknown":"unlisted";
}
async function renderTokenList(){
 const {tokens,activeId}=await tokenRegistry();const item=tokens.find(t=>t.id===activeId),id=$("project").value;
 if(item && id){
  const key=evidenceKey(item,id),saved=await browser.storage.session.get(key);
  if(saved[key])gitEvidence.set(key,saved[key]);
 }
 headerTokenRegistry={tokens,activeId};paintGitHeader();const list=$("git-token-list");list.replaceChildren();
 const profile=projects[$("git-project").value]||projects[$("project").value];
 $("git-token-context").textContent=profile?.repo?"Jetons pour "+profile.repo+" — accès en lecture, sélection manuelle.":"Sélectionne un projet pour comparer les accès.";
 if(!tokens.length){const p=document.createElement("p");p.textContent="Aucun jeton. Clique sur + Ajouter pour connecter GitHub.";p.className="hint";list.append(p);return {tokens,activeId};}
 const rank=item=>item.account?.rejected||item.account?.expiresAt&&item.account.expiresAt<=Date.now()?5:item.neutralized?4:tokenCompatibility(item,profile)==="compatible"?(item.id===activeId?0:1):item.id===activeId?2:3;
 for(const item of [...tokens].sort((a,b)=>rank(a)-rank(b))){
  const compatibility=tokenCompatibility(item,profile);
  const active=item.id===activeId,expired=!!item.account?.expiresAt&&item.account.expiresAt<=Date.now(),rejected=!!item.account?.rejected;
  const row=document.createElement("div");row.className="token-row";row.dataset.active=String(active&&!expired&&!rejected&&compatibility==="compatible");row.dataset.compatibility=expired||rejected?"error":item.neutralized?"neutralized":compatibility;
  const title=document.createElement("strong");title.textContent=item.label;
  const state=document.createElement("p");state.textContent="@"+item.account.login+" · "+(expired?"Expiré":rejected?"Refusé":active?"Actif":item.neutralized?"Neutralisé":"Inactif")+" · ••••••••";
  const expiry=document.createElement("p");expiry.textContent=(compatibility==="compatible"?"Dépôt accessible dans la liste vérifiée":compatibility==="unlisted"?"Dépôt absent de la liste vérifiée":"Accès au dépôt à vérifier")+" · "+(item.account.expiresAt?"Expiration GitHub : "+connectionDate.format(item.account.expiresAt):"Échéance non communiquée");
  const actions=document.createElement("div");actions.className="token-actions";
  const toggle=document.createElement("button");toggle.className="token-switch";toggle.setAttribute("role","switch");toggle.setAttribute("aria-checked",String(active));toggle.setAttribute("aria-label",(active?"Désactiver ":"Activer ")+item.label);toggle.textContent=active?"Actif":"Inactif";toggle.disabled=tokenOperation;toggle.addEventListener("click",()=>changeToken(item.id,active?"neutralize":"activate"));
  const remove=document.createElement("button");remove.className="quiet";remove.textContent="−";remove.setAttribute("aria-label","Retirer "+item.label);remove.disabled=tokenOperation;remove.addEventListener("click",()=>changeToken(item.id,"remove"));
  actions.append(toggle,remove);row.append(title,state,expiry,actions);list.append(row);
 }
 return {tokens,activeId};
}
async function changeToken(id,action){
 if(tokenOperation)return;tokenOperation=true;
 try{
  if(action==="activate"&&!await browser.permissions.request({origins:[githubOrigin]}))throw Error("Autorisation GitHub refusée.");
  const {tokens,activeId}=await tokenRegistry();const item=tokens.find(t=>t.id===id);if(!item)return;
  if(action==="activate"){
   try{item.account=await readAccount(item.token);}catch(e){if(e.status===401){item.account={...item.account,rejected:true};await setTokenRegistry(tokens,activeId);}throw e;}
   item.neutralized=false;await setTokenRegistry(tokens,id);resetRepositories("Chargement des dépôts…");tokenFeedback("Jeton activé : "+item.label);
  }else if(action==="neutralize"&&activeId===id){
   item.neutralized=true;await setTokenRegistry(tokens,null);resetRepositories("Choisis un jeton actif");tokenFeedback("Jeton neutralisé. Tu peux le réactiver.");
  }else if(action==="remove"){
   await setTokenRegistry(tokens.filter(t=>t.id!==id),activeId===id?null:activeId);if(activeId===id)resetRepositories("Choisis un jeton actif");tokenFeedback("Jeton retiré du Bridge (non révoqué sur GitHub).");
  }
 }catch(e){tokenFeedback(e.message);}finally{tokenOperation=false;await refreshGitPanel();}
}
$("git-add-token").addEventListener("click",()=>{$("git-connect-options").open=!$("git-connect-options").open;if($("git-connect-options").open)$("git-token-name").focus();});
async function refreshGitPanel(){
 const {gitAccount,gitToken,gitTokenName}=await browser.storage.session.get(["gitAccount","gitToken","gitTokenName"]);
 const registry=await renderTokenList();
 if(!gitFormInitialized){$("git-connect-options").open=false;gitFormInitialized=true;}
 const expired=gitAccount?.expiresAt&&gitAccount.expiresAt<=Date.now();
 const rejected=expired||gitAccount?.rejected;
 const connected=gitAccount&&gitToken&&!rejected;
 const state=$("git-account-state");
 state.dataset.state=rejected?"error":connected?"on":"warn";
 state.textContent=connected||rejected?
  "@"+gitAccount.login+" · "+(expired?"Jeton expiré":rejected?"Jeton refusé":"Jeton vérifié")+
  (gitAccount.expiresAt?" · Expiration GitHub "+connectionDate.format(gitAccount.expiresAt):" · Échéance non communiquée par GitHub"):
  registry.tokens.length?"Jetons enregistrés · aucun actif":"Aucun jeton enregistré · mode public disponible.";
 $("git-disconnect").hidden=true;
 $("git-recheck").hidden=!gitToken;
 $("git-list").disabled=!connected;
 $("git-repos").disabled=!connected;
 $("git-choose-repo").disabled=!connected||!$("git-repos").value;
 if(connected&&!reposRequested)await loadRepositories();
 const profile=projects[$("git-project").value]||projects[$("project").value];
 if(!tokenNameEdited) $("git-token-name").value=typeof gitTokenName==="string"?gitTokenName:"BAW Journal Bridge - "+(profile?.repo?.split("/")[1]||"nom-du-depot");
 $("git-edit-project").disabled=!$("git-project").value||$("git-project").value==="demo";
 $("git-open-project").disabled=!$("git-project").value;
 const candidate=$("git-project").value;
 $("git-verify").disabled=!projects[candidate];
 $("git-check-status").textContent=projects[candidate]?(isProjectVerified(candidate)?"Fichiers vérifiés · ":"Projet à vérifier · ")+projects[candidate].name:"Sélectionne un projet.";
 await refreshChatState();
}
async function openGitPage(url,feedback=gitFeedback){
 try{await browser.tabs.create({url});return true;}catch{feedback("Impossible d’ouvrir cet onglet.");return false;}
}
const tokenFeedback=message=>{$("git-token-feedback").textContent=message;};
const copyFeedback=message=>{$("git-copy-feedback").textContent=message;};
const chatFeedback=message=>{$("chat-feedback").textContent=message;};
$("git-token-name").addEventListener("input",()=>{tokenNameEdited=true;browser.storage.session.set({gitTokenName:$("git-token-name").value}).catch(()=>copyFeedback("Nom modifié ; impossible de mémoriser le nom pour cette session."));});
for(const [field,label] of [["name","Nom"],["description","Description"]]){
 $("git-copy-"+field).addEventListener("click",async()=>{
  const input=$("git-token-"+field);
  try{await navigator.clipboard.writeText(input.value);copyFeedback(label+(field==="name"?" copié":" copiée")+". Colle ce texte dans le formulaire GitHub.");}
  catch{input.select();copyFeedback("Copie automatique indisponible. Le texte est sélectionné pour une copie manuelle.");}
 });
}
$("git-token-help").addEventListener("click",async()=>{
 if(await openGitPage(gitTokenForm,copyFeedback)){
  copyFeedback("Formulaire GitHub ouvert. Après avoir généré et copié le jeton, reviens le coller ci-dessous.");
  $("git-token").focus();
 }
});
$("git-copy-link").addEventListener("click",async()=>{
 try{await navigator.clipboard.writeText(gitTokenForm);copyFeedback("Lien du formulaire copié. Colle-le dans la barre d’adresse de Firefox pour créer ton jeton.");}
 catch{copyFeedback("Copie indisponible. Utilise le bouton « Ouvrir la création sur GitHub ».");}
});
$("git-token").addEventListener("input",()=>{
 tokenFeedback($("git-token").value.trim()?"Jeton saisi · à vérifier.":"");
});
$("git-manage-account").addEventListener("click",()=>openGitPage("https://github.com/settings/personal-access-tokens"));
$("git-new-repo").addEventListener("click",()=>openGitPage("https://github.com/new"));
$("git-template").addEventListener("click",()=>openGitPage("https://github.com/brokenarmsworkshop/baw-journal-bridge/tree/main/templates/repository"));
async function verifyGitToken(recheck){
 const buttons=["git-connect","git-recheck","git-disconnect"].map($);
 if(tokenOperation||buttons.some(button=>button.disabled))return;
 tokenOperation=true;
 buttons.forEach(button=>{button.disabled=true;});
 tokenFeedback("Vérification auprès de GitHub…");
 try{
  if(!await browser.permissions.request({origins:[githubOrigin]}))throw Error("Autorisation GitHub refusée.");
  const {gitToken,gitAccount}=await browser.storage.session.get(["gitToken","gitAccount"]);
  const token=normalizeToken(recheck?gitToken:$("git-token").value);
  let account;
  try{account=await readAccount(token);}
  catch(e){
   if(recheck&&e.status===401&&gitAccount){const {tokens,activeId}=await tokenRegistry();const item=tokens.find(t=>t.id===activeId);if(item)item.account={...gitAccount,rejected:true};await setTokenRegistry(tokens,activeId);}
   throw e;
  }
  const {tokens,activeId}=await tokenRegistry();let item=tokens.find(t=>t.token===token);
  if(!item){item={id:crypto.randomUUID(),label:$("git-token-name").value.trim()||"Jeton GitHub",token,account};tokens.push(item);}else{item.account=account;if(!recheck)item.label=$("git-token-name").value.trim()||item.label;}
  item.neutralized=false;await setTokenRegistry(tokens,item.id);
  if(recheck)resetRepositories("Chargement des dépôts…");
  if(!recheck){
   $("git-token").value="";
   $("git-connect-options").open=false;
   resetRepositories("Chargement des dépôts…");
   $("git-choose-repo").disabled=true;
  }
  tokenFeedback("Jeton accepté pour @"+account.login+". Les dépôts sont listés dans « Choisir un projet ».");
 }catch(e){tokenFeedback(e.message);}
 finally{
  buttons.forEach(button=>{button.disabled=false;});
  tokenOperation=false;await refreshGitPanel();
 }
}
$("git-connect").addEventListener("click",()=>verifyGitToken(false));
$("git-recheck").addEventListener("click",()=>verifyGitToken(true));
$("git-disconnect").addEventListener("click",async()=>{const {activeId}=await tokenRegistry();if(activeId)await changeToken(activeId,"neutralize");});
function resetRepositories(placeholder){
 reposRequested=false;
 reposRequestId++;
 availableRepos=[];
 $("git-repos").replaceChildren(new Option(placeholder,""));
 $("git-choose-repo").disabled=true;
}
async function loadRepositories(){
 const requestId=++reposRequestId;
 reposRequested=true;
 const {gitToken}=await browser.storage.session.get("gitToken");
 if(!gitToken||requestId!==reposRequestId)return;
 projectFeedback("Chargement des dépôts GitHub…");
 try{
  const result=await listRepos(gitToken);
  if(requestId!==reposRequestId)return;
  availableRepos=result.repos;
  const registry=await tokenRegistry();
  const item=registry.tokens.find(t=>t.id===registry.activeId&&t.token===gitToken);
  if(item&&requestId===reposRequestId){item.access={repos:result.repos.map(r=>r.repo),truncated:result.truncated,checkedAt:Date.now()};await setTokenRegistry(registry.tokens,registry.activeId);await renderTokenList();}
  if(requestId!==reposRequestId)return;
  const previous=$("git-repos").value;
  $("git-repos").replaceChildren(new Option("Choisir un dépôt",""),...availableRepos.map(r=>new Option(r.repo+(r.private?" · privé":""),r.repo)));
  if(availableRepos.some(r=>r.repo===previous))$("git-repos").value=previous;
  $("git-choose-repo").disabled=!$("git-repos").value;
  projectFeedback(availableRepos.length?availableRepos.length+" dépôt(s) accessible(s)."+(result.truncated?" Liste limitée à 1 000 entrées.":""):"Aucun dépôt accessible. Vérifie les dépôts sélectionnés dans ton jeton.");
 }catch(e){if(requestId===reposRequestId)projectFeedback(e.message+" Tu peux actualiser la liste.");}
}
$("git-list").addEventListener("click",loadRepositories);
$("git-repos").addEventListener("change",()=>{$("git-choose-repo").disabled=!$("git-repos").value;});
function fillProject(p={},id=null,reveal=true){editingProject=id;for(const [field,value] of Object.entries({name:"",repo:"",branch:"main",journal:"journal/README.md",pilot:"ROADMAP.md",rules:"AGENTS.md",...p}))if($("new-"+field))$("new-"+field).value=value;$("new-repo").readOnly=!!id;$("new-branch").readOnly=!!id;if(reveal){$("project-config").open=true;$("new-name").focus();}}
$("git-choose-repo").addEventListener("click",async()=>{
 const r=availableRepos.find(x=>x.repo===$("git-repos").value);
 if(!r)return;
 const existing=Object.entries(projects).find(([,p])=>p.repo.toLowerCase()===r.repo.toLowerCase()&&p.branch===r.branch);
 if(existing){
  continueToAi(existing[0]);
  projectFeedback("Ce dépôt est déjà configuré. Le projet existant a été sélectionné.");
  return;
 }
 projectFeedback("Vérification de "+r.repo+" sur la branche "+r.branch+"…");
 fillProject({name:r.repo.split("/")[1],repo:r.repo,branch:r.branch},null,false);
 await saveProject();
});
$("git-public").addEventListener("click",()=>fillProject());
$("git-project").addEventListener("change",()=>{ $("git-check-results").replaceChildren();refreshGitPanel().catch(e=>gitFeedback(e.message)); });
$("git-open-project").addEventListener("click",()=>{try{continueToAi($("git-project").value);}catch(e){gitFeedback(e.message);}});
$("git-edit-project").addEventListener("click",()=>{const id=$("git-project").value;if(projects[id]&&id!=="demo")fillProject(projects[id],id);});
function isProjectVerified(id){
 return !!projects[id]&&verifiedProjects[id]===JSON.stringify(projects[id]);
}
async function storeVerifiedProject(id,profile,saveProfile=false){
 const saved=await browser.storage.local.get(["profiles","verifiedProjects"]);
 const nextVerification={...saved.verifiedProjects,[id]:JSON.stringify(profile)};
 const data={verifiedProjects:nextVerification};
 if(saveProfile)data.profiles={...saved.profiles,[id]:profile};
 await browser.storage.local.set(data);
 verifiedProjects=nextVerification;
}
function renderChecks(checks){$("git-check-results").replaceChildren(...checks.map(c=>{const p=document.createElement("p");p.textContent=(c.ok?"✓ ":"✗ ")+c.path+(c.error?" — "+c.error:"");return p;}));}
$("git-verify").addEventListener("click",async()=>{
 try{
  const id=$("git-project").value;
  if(!projects[id])throw Error("Choisis un projet.");
  if(!await browser.permissions.request({origins:[githubOrigin]}))throw Error("Autorisation GitHub refusée.");
  const {gitToken}=await browser.storage.session.get("gitToken");
  const checks=await checkProfile(projects[id],gitToken||"");
  await rememberGitCheck(id,projects[id],gitToken,checks.every(c=>c.ok));
  if(id===$("git-project").value)renderChecks(checks);
  if(checks.every(c=>c.ok)){
   await storeVerifiedProject(id,projects[id]);
   if(id===$("git-project").value)$("git-check-status").textContent="Fichiers du projet vérifiés.";
  }else{
   const next={...(await browser.storage.local.get("verifiedProjects")).verifiedProjects};
   delete next[id];
   await browser.storage.local.set({verifiedProjects:next});
   verifiedProjects=next;
   if(id===$("git-project").value)$("git-check-status").textContent="Fichiers manquants ou inaccessibles.";
  }
  await refreshListener();
 }catch(e){gitFeedback(e.message);}
});
$("workspace-configure-agents").addEventListener("click",()=>setView("ai"));
$("chat-login").addEventListener("click",()=>openGitPage("https://chatgpt.com/",chatFeedback));
$("chat-confirm").addEventListener("click",async()=>{
 try{
  const label=$("chat-session-name").value.trim().slice(0,60);
  if(!label){$("chat-session-name").focus();throw Error("Saisis un nom pour reconnaître cette session.");}
  if(!await browser.permissions.request({origins:[host]}))throw Error("Autorisation ChatGPT refusée.");
  if(!await hasChatTab())throw Error("Ouvre ChatGPT dans une fenêtre normale, connecte-toi puis confirme ici.");
  const prior=await browser.storage.session.get(["chatSessionId","chatSessionLabel"]);
  const chatSessionId=prior.chatSessionLabel===label && prior.chatSessionId ? prior.chatSessionId : crypto.randomUUID();
  await browser.storage.session.set({chatSessionConfirmed:true,chatSessionLabel:label,chatSessionId});
  $("chat-session-name").value="";
  chatFeedback("Session confirmée pour cette session Firefox.");
  await refreshChatState();
  await refreshListener();
 }catch(e){chatFeedback(e.message);}
});
$("chat-clear").addEventListener("click",async()=>{
 await browser.storage.session.remove(["chatSessionConfirmed","chatSessionLabel","chatSessionId"]);
 chatFeedback("Confirmation retirée du Bridge.");
 await refreshChatState();
 await refreshListener();
});
$("ai-use-project").addEventListener("click",async()=>{
 const project=$("project").value;
 try{
  const tab=await active(),url=projectHomeUrl(tab?.url);
  if(!url || tab.incognito)throw Error("Ouvre la page d’accueil du projet ChatGPT dans une fenêtre normale.");
  const session=await browser.storage.session.get(["chatSessionConfirmed","chatSessionId"]);
  if(!session.chatSessionConfirmed || !projects[project])throw Error("Confirme d’abord ton compte et choisis le projet Git.");
  const sessionId=session.chatSessionId||crypto.randomUUID();
  const target={url,session:sessionId,label:tab.title?.trim()||url.split("/")[2]};
  await browser.storage.session.set({chatSessionId:sessionId,[targetKey(project)]:target});
  await refreshChatState();
  await refreshListener();
  status("Projet ChatGPT sélectionné.");
 }catch(e){$("ai-project-state").textContent=e.message;}
});
function refreshChatTabState(){
 refreshChatState().then(refreshListener).catch(()=>{});
}
browser.tabs.onUpdated.addListener((id,change)=>{if(change.url||change.status==="complete")refreshChatTabState();});
browser.tabs.onRemoved.addListener(refreshChatTabState);
$("setup-next").addEventListener("click",()=>{if(setupAction==="settings")showSettings("surveillance-group");else setView(setupAction);});
