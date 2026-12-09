import {buildPrompt,isChatRoot,isChatThread,estimateVisibleTokens,fillComposer,inspectChat,normalizeDraft} from "./quest-core.mjs";
const $=id=>document.getElementById(id);
const HOST="https://chatgpt.com/*";
let os="inconnu",windowId=null,tabId=null,prompt="",started=null,replyChars=null,observing=false,launching=false,refreshing=false,envBusy=false,epoch=0,privateWindow=false,replySeen=false,ownedTabId=null,draftKey=null,saveQueue=Promise.resolve(),ready=false;
const feedback=s=>$("feedback").textContent=s;
const normal=t=>t&&!t.incognito&&t.windowId===windowId;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function show(id,visible=true){$(id).hidden=!visible}
function diagnostic(code,detail=""){const node=$("launch-diagnostic");node.textContent=code+(detail?" · "+detail:"");show("diagnostic-panel");}
function saveDraft(){
 if(!ready||privateWindow||!draftKey)return Promise.resolve();
 const data=normalizeDraft({idea:$("idea").value,prepared:!!prompt,prompt,cadrage:$("cadrage").value,metrics:$("metrics").checked,started,replyChars,acceptance:$("acceptance").value,progress:!$("progress-panel").hidden,replySeen,tabId:ownedTabId});
 const persistent=$("persist-idea").checked;
 saveQueue=saveQueue.catch(()=>{}).then(async()=>{
  await browser.storage.session.set({[draftKey]:data});
  if(persistent)await browser.storage.local.set({questPersistentIdea:{idea:data.idea}});
  // A non-persistent draft in a separate window must not erase the saved idea.
  $("draft-state").textContent=persistent?"Idée conservée sur cet appareil.":"Idée conservée pendant cette session Firefox.";
 }).catch(()=>{$("draft-state").textContent="Sauvegarde non confirmée. Copiez votre idée avant de quitter.";});
 return saveQueue;
}
function restoreDraft(data){
 const d=normalizeDraft(data);if(!d)return;
 $("idea").value=d.idea;$("cadrage").value=d.cadrage;$("metrics").checked=d.metrics;
 started=d.started;replyChars=d.replyChars;$("acceptance").value=d.acceptance;replySeen=d.replySeen;ownedTabId=d.tabId;
 if(d.prepared){
  prompt=d.prompt||buildPrompt(d.idea,{os});$("preview").value=prompt;$("hero").dataset.stage=d.replySeen?"reply":"prepared";show("idea-panel",false);show("preview-panel");show("env-panel");show("progress-panel",d.progress);show("manual-next",true);
  feedback("Votre idée a été retrouvée. Aucune injection ni observation ne reprend sans votre action.");
 }
 paintMetrics();
}
$("idea").addEventListener("input",saveDraft);
$("cadrage").addEventListener("input",saveDraft);
$("persist-idea").addEventListener("change",async()=>{
 if(!ready||privateWindow)return;
 await saveDraft();
 if(!$("persist-idea").checked){
  try{await browser.storage.local.remove("questPersistentIdea");$("draft-state").textContent="Idée conservée uniquement pendant cette session Firefox.";}catch{$("draft-state").textContent="Retrait de la copie locale non confirmé.";}
 }
});
$("forget-idea").addEventListener("click",async()=>{
 if(!ready||launching)return;
 halt();ownedTabId=null;prompt="";started=null;replyChars=null;replySeen=false;
 $("idea").value="";$("preview").value="";$("cadrage").value="";$("acceptance").value="";$("metrics").checked=false;$("persist-idea").checked=false;
 $("hero").dataset.stage="seed";show("idea-panel");for(const id of ["preview-panel","env-panel","progress-panel","metrics-panel","diagnostic-panel"])show(id,false);
 await saveQueue.catch(()=>{});
 try{await browser.storage.session.remove(draftKey);await browser.storage.local.remove("questPersistentIdea");$("draft-state").textContent="Idée oubliée dans le Bridge.";}catch{$("draft-state").textContent="Effacement non confirmé.";}
 feedback("L’onglet ChatGPT et les fichiers exportés ne sont pas modifiés.");
});
function paintMetrics(){
 if(started===null||!$("metrics").checked){show("metrics-panel",false);return;}
 show("metrics-panel");$("elapsed").textContent=Math.floor((Date.now()-started)/1000)+" s";
 $("tokens-in").textContent=prompt?("≈ "+estimateVisibleTokens(prompt)):"—";
 $("tokens-out").textContent=replyChars===null?"—":"≈ "+Math.ceil(replyChars/4);
 $("utility").textContent=$("acceptance").value==="yes"?"Utile, déclaré":$("acceptance").value==="no"?"Pas encore, déclaré":"Non évaluée";
}
async function refreshEnvironment(){
 if(windowId===null||envBusy||privateWindow)return;
 envBusy=true;
 try{
  const tabs=await browser.tabs.query({windowId});const wins=await browser.windows.getAll({populate:false});
  const safe=tabs.filter(normal);const allowed=await browser.permissions.contains({origins:[HOST]});
  let chat=[];
  if(allowed)chat=(await browser.tabs.query({windowId,url:HOST})).filter(normal);
  $("environment").textContent="Firefox · "+os+" · "+wins.filter(w=>!w.incognito).length+" fenêtre(s) normale(s) · "+safe.length+" onglet(s) dans cette fenêtre";
  show("revoke",allowed);
  $("chat-state").textContent=allowed?("ChatGPT : "+chat.length+" onglet(s) détecté(s)"+(chat.some(t=>t.active)?" · actif":"")+". Compte et formule non vérifiés."):"ChatGPT : accès non autorisé ; aucun état déduit.";
  if(observing&&tabId!==null&&allowed&&!refreshing){await observe();}
  else if(observing&&!allowed){halt();feedback("Permission retirée. Observation arrêtée.");}
 }catch{ $("environment").textContent="État navigateur indisponible."; }finally{envBusy=false;}
}
function halt(){epoch++;observing=false;tabId=null;show("stop",false);show("capture",false)}
async function observe(){
 if(refreshing||!observing||tabId===null)return;
 refreshing=true;const e=epoch,id=tabId;
 try{
  const t=await browser.tabs.get(id);
  if(e!==epoch)return;
  if(!normal(t)||!isChatThread(t.url)){halt();feedback("L’onglet de travail a changé ou n’est plus disponible.");return;}
  const res=await browser.scripting.executeScript({target:{tabId:id},func:inspectChat,args:[prompt,$("metrics").checked,false]});
  if(e!==epoch)return;
  const r=res[0]?.result;
  if(!r)return;
  const hint=r.hint==="login-visible"?"Connexion proposée par le site":r.hint==="profile-visible"?"Contrôle de profil visible":"État du compte inconnu";
  $("chat-state").textContent="ChatGPT · "+hint+" · formule non vérifiée.";
  if(r.code==="wrong-page"){halt();return}
  if(r.code==="sent"||r.code==="generating")feedback("Message identifié. En attente de la première réponse.");
  if(r.code==="reply"){
   $("hero").dataset.stage="reply";show("progress-panel");show("capture");replySeen=true;
   if($("metrics").checked&&Number.isFinite(r.replyChars))replyChars=r.replyChars;
   $("opportunity").textContent=r.opportunity==="PROJET"?"Suggestion IA : envisager un projet persistant.":r.opportunity==="EXPORT"?"Suggestion IA : conserver un cadrage local.":r.opportunity==="CONTINUER"?"Suggestion IA : approfondir votre idée.":"Première réponse observée. À vous de choisir la suite.";
   feedback("Première réponse détectée ; vérifiez sa pertinence. Les suggestions ne déclenchent aucune action.");saveDraft();
  }else if(replySeen&&r.code==="unmatched"){halt();feedback("Premier dialogue terminé. Observation arrêtée après changement de conversation ou nouveau message.")}
 }catch{if(e===epoch){halt();feedback("Observation indisponible. Vous pouvez continuer manuellement.");}}
 finally{refreshing=false;paintMetrics();}
}
$("prepare").addEventListener("click",()=>{
 try{prompt=buildPrompt($("idea").value,{os});$("preview").value=prompt;$("hero").dataset.stage="prepared";show("idea-panel",false);show("preview-panel");show("env-panel");feedback("Votre message est prêt. Vous décidez de la suite.");saveDraft();refreshEnvironment();}
 catch(e){feedback(e.message);}
});
$("edit").addEventListener("click",()=>{if(launching)return;halt();prompt="";started=null;replyChars=null;replySeen=false;$("metrics").checked=false;$("preview").value="";$("cadrage").value="";$("acceptance").value="";$("hero").dataset.stage="seed";show("preview-panel",false);show("manual-next",false);show("progress-panel",false);show("metrics-panel",false);show("env-panel",false);show("idea-panel");$("idea").focus();feedback("");saveDraft();});
$("metrics").addEventListener("change",()=>{started=$("metrics").checked?Date.now():null;replyChars=null;paintMetrics();saveDraft()});
$("acceptance").addEventListener("change",()=>{paintMetrics();saveDraft()});
async function prepareInTab(reuse){
 if(!ready||!prompt||launching||windowId===null||privateWindow)return;
 launching=true;$("launch").disabled=true;$("retry-active").disabled=true;$("edit").disabled=true;
 halt();replySeen=false;const e=epoch;
 diagnostic("Q0_PERMISSION","Demande d’autorisation");
 try{
  // Must run in the direct user gesture.
  const allowed=await browser.permissions.request({origins:[HOST]});
  if(!allowed){diagnostic("Q0_DENIED");feedback("Accès refusé. Utilisez la copie manuelle si vous le souhaitez.");return}
  const win=await browser.windows.get(windowId);
  if(win.incognito){diagnostic("Q0_PRIVATE");return}
  let t;
  if(reuse){
   t=(await browser.tabs.query({windowId,active:true}))[0];
   if(!normal(t)||!Number.isInteger(t.id)||!isChatRoot(t.url)){diagnostic("Q0_ACTIVE_NOT_ROOT");feedback("Sélectionnez un nouvel onglet ChatGPT vide, puis cliquez de nouveau sur Réessayer.");return;}
  }else{
   diagnostic("Q0_OPEN","Ouverture de ChatGPT");
   t=await browser.tabs.create({windowId,url:"https://chatgpt.com/",active:true});
  }
  if(!normal(t)||!Number.isInteger(t.id)){diagnostic("Q0_TAB_INVALID");return;}
  ownedTabId=t.id;await saveDraft();
  let result="not-ready",last={};
  for(let i=0;i<30;i++){
   if(e!==epoch||!await browser.permissions.contains({origins:[HOST]})){diagnostic("Q0_REVOKED");return;}
   const current=await browser.tabs.get(t.id);
   if(!normal(current)){diagnostic("Q0_TAB_CHANGED");return;}
   if(current.url&&isChatRoot(current.url)){
    diagnostic("Q0_PROBE","Recherche du champ de discussion ("+(i+1)+"/30)");
    try{
     const rows=await browser.scripting.executeScript({target:{tabId:t.id},func:fillComposer,args:[prompt]});
     last=rows[0]?.result||{};result=last.code||"no-result";
    }catch{result="script-error";}
    if(!["not-ready","script-error","no-result"].includes(result))break;
   }else if(current.status==="complete"&&current.url){result="wrong-page";break}
   else result="url-unavailable";
   await sleep(500);
  }
  diagnostic("Q0_"+result.toUpperCase().replace(/-/g,"_"),Number.isInteger(last.count)?"Champs compatibles : "+last.count:"");
  if(result!=="filled"){
   feedback("Préremplissage non confirmé ("+result+"). Aucun envoi effectué. Réessayez dans l’onglet ChatGPT ouvert ou utilisez la copie manuelle.");
   show("manual-next");return;
  }
  tabId=t.id;observing=true;show("stop");show("manual-next");
  feedback("Message prérempli. Relisez-le puis cliquez vous-même sur Envoyer dans ChatGPT.");
  await saveDraft();await refreshEnvironment();
 }catch{diagnostic("Q0_BROWSER_ERROR");feedback("Ouverture ou préremplissage impossible. Aucun envoi automatique. La copie manuelle reste disponible.")}
 finally{launching=false;$("launch").disabled=privateWindow;$("retry-active").disabled=privateWindow;$("edit").disabled=false;}
}
$("launch").addEventListener("click",()=>prepareInTab(false));
$("retry-active").addEventListener("click",()=>prepareInTab(true));
$("manual").addEventListener("click",async()=>{if(!prompt)return;try{await navigator.clipboard.writeText(prompt);feedback("Message copié. Collez-le dans ChatGPT et envoyez-le vous-même.");show("progress-panel")}catch{feedback("Copie indisponible. Sélectionnez le texte préparé.")}});
$("open-manual").addEventListener("click",async()=>{try{await browser.tabs.create({windowId:windowId??undefined,url:"https://chatgpt.com/"});show("progress-panel")}catch{feedback("Impossible d’ouvrir ChatGPT.")}});
$("manual-next").addEventListener("click",()=>{show("progress-panel");$("opportunity").textContent="Vous indiquez avoir obtenu une réponse. Choisissez la suite ; aucun résultat n’a été vérifié par cette action.";feedback("Parcours manuel : vous pouvez conserver votre cadrage ou créer un projet.");saveDraft();});
$("stop").addEventListener("click",()=>{halt();feedback("Observation arrêtée. Votre onglet et votre session restent ouverts.")});
$("revoke").addEventListener("click",async()=>{if(launching)return;halt();try{await browser.permissions.remove({origins:[HOST]});if(await browser.permissions.contains({origins:[HOST]}))throw Error("permission retained");await refreshEnvironment();feedback("Autorisation ChatGPT retirée du Bridge. Le site et vos comptes ne sont pas déconnectés.")}catch{feedback("Retrait non confirmé. Vérifiez les permissions du module dans Firefox.")}});
$("capture").addEventListener("click",async()=>{
 if(!observing||tabId===null)return;
 const e=epoch,id=tabId;
 try{const t=await browser.tabs.get(id);if(!normal(t)||!isChatThread(t.url)||!await browser.permissions.contains({origins:[HOST]}))throw Error();
 const res=await browser.scripting.executeScript({target:{tabId:id},func:inspectChat,args:[prompt,false,true]});
 if(e!==epoch)return;const r=res[0]?.result;
 if(r?.code!=="reply"||typeof r.cadrage!=="string")throw Error();
 if($("cadrage").value.trim()){feedback("Un cadrage est déjà présent. Effacez-le volontairement avant une nouvelle récupération.");return;}
 $("cadrage").value=r.cadrage;saveDraft();feedback("Réponse récupérée pour relecture (30 000 caractères maximum). Aucun fichier créé.");
 }catch{feedback("Réponse non récupérable ; vous pouvez coller une synthèse manuellement.")}
});
$("export").addEventListener("click",()=>{const text=$("cadrage").value.trim();if(!text){feedback("Rédigez ou collez d’abord un cadrage.");return;}
 const url=URL.createObjectURL(new Blob(["# Cadrage de mon projet\n\n"+text+"\n"],{type:"text/markdown;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="cadrage-projet.md";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);feedback("Export demandé à Firefox. Vérifiez le fichier téléchargé.");});
$("project-guide").addEventListener("click",()=>show("project-steps",$("project-steps").hidden));
$("motion").addEventListener("change",()=>{document.documentElement.dataset.motion=$("motion").checked?"reduce":"auto";browser.storage.local.set({questReducedMotion:$("motion").checked}).catch(()=>{})});
async function boot(){
 try{
  const s=await browser.storage.local.get(["selectedProject","appearance","questReducedMotion","questPersistentIdea"]);
  if(s.selectedProject&&!new URLSearchParams(location.search).has("start")){location.replace("popup.html");return;}
  document.documentElement.dataset.theme=["light","dark"].includes(s.appearance)?s.appearance:"auto";
  $("motion").checked=s.questReducedMotion===true;document.documentElement.dataset.motion=$("motion").checked?"reduce":"auto";
  $("edition").textContent=browser.runtime.getManifest().version+(browser.runtime.id.startsWith("lab-")?" · laboratoire":" · alpha");
  os=(await browser.runtime.getPlatformInfo()).os||"inconnu";const win=await browser.windows.getCurrent();windowId=win.id;privateWindow=win.incognito;
  if(privateWindow){$("launch").disabled=true;$("retry-active").disabled=true;$("persist-idea").disabled=true;feedback("Fenêtre privée : préremplissage et sauvegarde désactivés.")}
  else {
   draftKey="q000DraftWindow:"+windowId;
   const session=await browser.storage.session.get(draftKey);
   $("persist-idea").checked=!!s.questPersistentIdea;
   restoreDraft(session[draftKey]||s.questPersistentIdea);
   $("draft-state").textContent=$("persist-idea").checked?"Idée conservée sur cet appareil.":"Brouillon repris pendant cette session Firefox.";
  }
  ready=true;$("prepare").disabled=false;
  if(!$("env-panel").hidden)refreshEnvironment();
  for(const name of ["onActivated","onCreated","onRemoved","onUpdated","onAttached","onDetached"])browser.tabs[name]?.addListener(()=>{if(!$("env-panel").hidden)refreshEnvironment()});
  browser.windows.onCreated?.addListener(()=>{if(!$("env-panel").hidden)refreshEnvironment()});browser.windows.onRemoved?.addListener(()=>{if(!$("env-panel").hidden)refreshEnvironment()});
  browser.permissions.onRemoved?.addListener(()=>{if(!$("env-panel").hidden)refreshEnvironment()});
  setInterval(()=>{if(document.hidden)return;if(observing&&!$("env-panel").hidden)refreshEnvironment();if(started!==null)paintMetrics()},2000);
 }catch{ready=true;$("prepare").disabled=false;feedback("Certaines informations Firefox sont indisponibles. Le parcours manuel reste accessible.")}
}
boot();
