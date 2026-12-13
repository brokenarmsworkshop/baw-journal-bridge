import {conversationId} from "./conversation-route.mjs";
import {buildPrompt,isChatRoot,isChatThread,estimateVisibleTokens,fillComposer,inspectChat,normalizeDraft} from "./quest-core.mjs";
import {createLivingEngine,opportunityNotice} from "./living-engine.mjs";
import {transition,QUEST_CONTEXT,foldDue} from "./quest-state.mjs";
import {ideaExcerpt,SUPPORT_PROMPT,supportRoute,supportCandidate,inspectSupportOpening,supportConflict,sameConversation,cleanDialogueTitle,suggestDialogueTitle,inspectIdeaOpening,preparedIdeaMarker} from "./tool-access.mjs";
import {REGISTRY_KEY,normalizeRegistry,lookup,put,drop,migrate,stageFrom,mergeStage,validateRegistry} from "./dialogue-registry.mjs";
import {exportJourney,importJourney,MAX_JOURNEY_BYTES} from "./portable-journey.mjs";
import {guestJourney,guestPrompt,localOutline} from "./guest-journey.mjs";
const $=id=>document.getElementById(id);
const HOST="https://chatgpt.com/*";
let storedRegistry=normalizeRegistry(null),registryReady=false,navActive=null,renderedNav="";
const navStates=new Map();
let discoveryTab=null,discoveryOpening=null,ideaAnimation=null,devMode=false,supportSavedRoute=null,supportTabId=null,supportBusy=false,observedPath=null,auditDirect=false,sparkieOpen=false;
let os="inconnu",windowId=null,tabId=null,prompt="",started=null,replyChars=null,observing=false,launching=false,refreshing=false,envBusy=false,epoch=0,privateWindow=false,replySeen=false,ownedTabId=null,draftKey=null,saveQueue=Promise.resolve(),ready=false,turn=0,opportunity=null,topics=[],dismissed=[],boundPath=null,entries=[],journalEnabled=false,reviewOfferedFor=null,quest=null,lastQuestInteraction=0,folded=false,audio=null,lastSignal=0;
const feedback=s=>$("feedback").textContent=s;
const normal=t=>t&&!t.incognito&&t.windowId===windowId;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function show(id,visible=true){$(id).hidden=!visible}
let restoredReviewedJourney=false;
function renderGuestJourney(){
 show("guest-journey",!!prompt);
 const drafted=!!$("cadrage").value.trim();
 const reviewed=quest?.state==="validated";
 const restored=reviewed&&restoredReviewedJourney;
 const state=guestJourney({access:$("guest-access").value,drafted,reviewed,restored});
 const current=restored?"restore":reviewed?"file":drafted?"review":"path";
 for(const stage of ["path","review","file","restore"]){
  const node=$("guest-map-"+stage);
  if(stage===current)node.setAttribute("aria-current","step");
  else node.removeAttribute("aria-current");
 }
 $("guest-milestone").textContent=state.label;
 $("guest-next").textContent=state.next;
 $("guest-limit").textContent=state.limit;
}
$("guest-access").addEventListener("change",renderGuestJourney);
$("guest-copy").addEventListener("click",async()=>{
 if(!prompt||!$("idea").value.trim())return;
 try{
  await navigator.clipboard.writeText(guestPrompt($("idea").value));
  feedback("Consigne copiée. Collez-la dans le chat si vous choisissez de l’y envoyer.");
 }catch{
  feedback("Copie indisponible. Vous pouvez relire et sélectionner le message préparé.");
 }
});
$("guest-open").addEventListener("click",()=>$("open-manual").click());
$("guest-outline").addEventListener("click",()=>{
 if(!prompt||!$("idea").value.trim())return;
 if(!$("cadrage").value.trim())$("cadrage").value=localOutline($("idea").value);
 openProgressPath("export-path");
 $("cadrage").focus();
 renderGuestJourney();
 feedback("Complétez le cadrage avec vos propres mots. Les questions sont des repères.");
 saveDraft();
});
$("guest-save").addEventListener("click",()=>{
 setIdeaOpen(true);
 $("journey-file-fold").open=true;
 $("journey-export").focus();
});
let sparkieLocalRoute=null;
function hideSparkieLocal(){
 sparkieLocalRoute=null;
 show("sparkie-local",false);
}
function showSparkieLocal(route=null){
 const associated=route!==null;
 sparkieLocalRoute=route;
 show("sparkie-local");
 $("sparkie-local-message").textContent=associated
  ?"Ce chat est connecté à votre idée. Revenez-y pour poursuivre. La connexion seule n’active pas la lecture."
  :"Votre idée est prête. Vous pouvez préparer un chat ou copier le message. Une fois le chat connecté, le Bridge pourra vous y ramener.";
 $("sparkie-local-next").textContent=associated?"Revenir au chat connecté":"Voir le message préparé";
}
$("sparkie-local-later").addEventListener("click",()=>{
 const target=sparkieLocalRoute?$("dialogue-list").querySelector("button"):$("dialogue-summary");
 hideSparkieLocal();
 target?.focus();
});
$("sparkie-local-next").addEventListener("click",()=>{
 if(sparkieLocalRoute){void retrieveDialogue("idea",sparkieLocalRoute);return;}
 $("preview-fold").open=true;
 $("prepare-options").open=true;
 $("preview").closest("details").open=true;
 $("preview").scrollIntoView({block:"nearest"});
 $("preview").focus();
});
function refreshIdeaExcerpt(){
 $("idea-excerpt").textContent=ideaExcerpt($("idea").value);
 $("idea-heading").textContent=$("idea").value.trim()?"Mon idée de départ":"Commencer par mon idée";
 const idea=$("idea").value.trim(),input=$("dialogue-name"),suggestion=suggestDialogueTitle(idea);
 $("journey-export").disabled=!idea;
 input.placeholder=suggestion||"Nom proposé à partir de votre idée";
 const name=cleanDialogueTitle(input.value)||suggestion;
 show("dialogue-name-panel",!!idea);
 $("dialogue-summary").textContent=name?"Dialogue · "+name:"Mon dialogue IA";
 $("main-dialogue-return").textContent=name?"Reprendre « "+name+" »":"Reprendre mon dialogue principal";
 show("main-dialogue-return",false);
 if(ready)void refreshDialogueNav();
}
function setIdeaOpen(open,animate=true){const fold=$("idea-fold"),content=$("idea-content");refreshIdeaExcerpt();if(ideaAnimation){ideaAnimation.cancel();ideaAnimation=null;}fold.classList.remove("idea-closing");if(fold.open===open)return;if(!animate||document.documentElement.dataset.motion==="reduce"||document.documentElement.dataset.sparkle==="off"||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||!content.animate){fold.open=open;return;}if(open)fold.open=true;else fold.classList.add("idea-closing");const height=content.getBoundingClientRect().height;const frames=open?[{height:"0px",opacity:0},{height:height+"px",opacity:1}]:[{height:height+"px",opacity:1},{height:"0px",opacity:0}];const anim=content.animate(frames,{duration:380,easing:"ease-in-out"});ideaAnimation=anim;anim.onfinish=()=>{if(ideaAnimation!==anim)return;fold.open=open;fold.classList.remove("idea-closing");ideaAnimation=null;};}
$("idea-fold").querySelector("summary").addEventListener("click",event=>{event.preventDefault();const open=$("idea-fold").classList.contains("idea-closing")||!$("idea-fold").open;setIdeaOpen(open);if(open)$("idea").focus();});
const living=createLivingEngine(document,target=>{
 if(target==="quest"){show("active-quest");$("active-fold").open=true;$("active-quest").scrollIntoView({block:"start"});return;}
 if(target==="help"){$("preferences-fold").open=true;$("preferences-fold").scrollIntoView({block:"start"});return;}
 if(target==="archive"){void openDiscovery("quests");return;}
 if(target==="metrics"){$("metrics-fold").open=true;$("metrics-panel").scrollIntoView({block:"start"});$("metrics-fold").querySelector("summary").focus();return;}
 show("new-jump",false);$("progress-fold").open=true;
 if(target==="project"||target==="export"){$("other-paths").open=true;const path=$(target==="project"?"project-path":"export-path");path.open=true;path.scrollIntoView({block:"start"});path.querySelector("summary").focus();}else{$("progress-panel").scrollIntoView({block:"start"});$("progress-fold").querySelector("summary").focus();}
});

// UI state is derived from the local quest history, not from claims in AI text.
const stateNames={proposed:"Proposée",active:"En cours",deferred:"Reportée",validated:"Validée",withdrawn:"Validation retirée"};
function sound(){
 if(!$("spark-sound").checked||!audio||audio.state!=="running"||document.hidden||Date.now()-lastSignal<1500)return;
 lastSignal=Date.now();try{for(const [i,f] of [440,660].entries()){const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.14;o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.15)}}catch{}
}
async function playKnock(){if(!$("spark-sound").checked)return;try{if(!audio||audio.state==="closed")audio=new AudioContext();if(audio.state!=="running")await audio.resume();if(audio.state==="running")sound();else feedback("Le navigateur attend une interaction pour le son.");}catch{feedback("Son indisponible ; le signal visuel reste actif.");}}
$("bridge-about").querySelector("summary").addEventListener("click",()=>{
 if(!$("bridge-about").open)void playKnock();
});
$("spark-sound").addEventListener("change",async()=>{const enabled=$("spark-sound").checked;if(enabled)void playKnock();else{const old=audio;audio=null;if(old)void old.close().catch(()=>{});}if(!privateWindow)await browser.storage.local.set({questSparkSound:enabled}).catch(()=>{});});
$("spark-prefs").addEventListener("click",()=>{$("preferences-fold").open=true;$("spark-sound").scrollIntoView({block:"center"});$("spark-sound").focus();});
function questChange(action,source="bridge",eventTurn=turn){
 const next=transition(quest,action,{at:new Date().toISOString(),source,turn:eventTurn,text:$("cadrage").value,origin:$("idea").value});
 if(next===quest)return false;
 if(action==="validate"||action==="withdraw")restoredReviewedJourney=false;
 quest=next;renderGuestJourney();lastQuestInteraction=Date.now();folded=false;renderQuest();saveDraft();
 if(action==="propose"&&sparkieOpen){living.offer({kind:"discovery",title:"Une quête : Capitaliser",message:"Souhaitez-vous conserver un cadrage portable ?",target:"quest"});sound()}
 if(action==="validate"){living.effect("success");if(!next.history.slice(0,-1).some(e=>e.state==="validated")){void saveDraft().then(()=>openDiscovery("quests",true));$("quest-nav").classList.add("rail-discovered");}}
 return true;
}
function renderQuest(){
 const exists=!!quest,active=exists&&quest.state!=="validated",history=exists&&quest.history.some(e=>e.state==="validated");
 show("active-quest",active);show("quest-nav",history);show("nav-quests",history);show("nav-library",history&&!!quest.artifact);show("quest-archive",history);show("library-panel",false);
 if(!exists)return;
 $("quest-summary").textContent="Capitaliser · "+stateNames[quest.state];$("quest-status").textContent=stateNames[quest.state];
 show("quest-accept",["proposed","deferred"].includes(quest.state));show("quest-later",quest.state==="proposed");
 for(const id of ["quest-work","quest-copy","quest-context","quest-validate"])show(id,quest.state==="active");
 $("quest-history").textContent="L’historique complet est dans le nouvel onglet Quêtes. Vous pouvez retirer cette validation sans effacer votre copie.";
 $("library-text").textContent=(quest.state==="validated"?"Acquis validé":"Copie conservée — validation retirée")+"\n\n"+quest.artifact;
 show("quest-reopen",quest.state==="validated");
}
$("quest-manual").addEventListener("click",()=>questChange("propose","manual"));
$("quest-accept").addEventListener("click",()=>{if(questChange("accept")){living.clear();$("active-fold").open=true;feedback("Quête active. Poursuivez dans le même chat ou copiez la consigne.")}});
$("quest-later").addEventListener("click",()=>{if(questChange("defer"))living.clear()});
$("quest-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(QUEST_CONTEXT);feedback("Consigne copiée. Collez-la dans votre conversation ; aucun envoi automatique.")}catch{feedback("Copie indisponible.")}});
$("quest-work").addEventListener("click",()=>{show("progress-panel");$("progress-fold").open=true;$("other-paths").open=true;$("export-path").open=true;$("export-path").scrollIntoView({block:"start"})});
$("quest-validate").addEventListener("click",()=>{
 if($("cadrage").value.trim()===localOutline($("idea").value)){
  feedback("Complétez les questions du cadrage avant de valider votre acquis.");
  $("quest-work").click();
  $("cadrage").focus();
  return;
 }
 if(!questChange("validate")){feedback("Rédigez ou récupérez puis relisez votre cadrage avant validation.");$("quest-work").click();return;}living.clear();feedback("Acquis validé. Sparkie débloque votre journal des quêtes et votre bibliothèque ; utilisez les nouveaux accès latéraux. Exportez pour une conservation durable.")});
$("quest-reopen").addEventListener("click",()=>{if(questChange("withdraw")){$("active-fold").open=true;feedback("Validation retirée. Copie et historique conservés.")}});
function goPanel(id,fold){if(id==="listener-panel")setListenerPanel(true);if(fold==="idea-fold")setIdeaOpen(true);else $(fold).open=true;$(id).scrollIntoView({block:"start"});}
$("nav-project").addEventListener("click",()=>{goPanel("idea-panel","idea-fold")});
async function openDiscovery(space,automatic=false){
 if(privateWindow||!ready||!draftKey){feedback("Cet espace local n’est pas disponible dans cette fenêtre.");return;}if(automatic&&!quest?.history.some(e=>e.state==="validated"))return;
 if(discoveryOpening){await discoveryOpening;if(!automatic)return openDiscovery(space);return;}
 const url=browser.runtime.getURL("discovery.html")+"?window="+encodeURIComponent(windowId)+"#"+space;
 discoveryOpening=(async()=>{try{await saveDraft();const saved=await browser.storage.session.get(draftKey);if(automatic&&!saved[draftKey]?.quest?.history?.some(e=>e.state==="validated"))throw Error("session");
 if(discoveryTab!==null){try{const t=await browser.tabs.get(discoveryTab);if(t.windowId===windowId&&t.url?.startsWith(browser.runtime.getURL("discovery.html")+"?")){await browser.tabs.update(t.id,{url,active:!automatic});return;}}catch{}}
 const t=await browser.tabs.create({windowId,url,active:!automatic});discoveryTab=t.id;
 }catch{feedback("Nouvel espace non ouvert. Utilisez son accès latéral pour réessayer.");}})();
 try{await discoveryOpening;}finally{discoveryOpening=null;}
}
$("nav-quests").addEventListener("click",()=>void openDiscovery("quests"));
$("nav-library").addEventListener("click",()=>void openDiscovery("library"));
$("rail-fold").addEventListener("click",()=>{const n=$("quest-nav"),collapsed=n.classList.toggle("rail-folded");$("rail-fold").setAttribute("aria-expanded",String(!collapsed));$("rail-fold").setAttribute("aria-label",collapsed?"Déployer les accès":"Replier les accès");$("rail-fold").textContent=collapsed?"›":"‹";});
$("library-export").addEventListener("click",()=>{if(!quest?.artifact)return;const u=URL.createObjectURL(new Blob([quest.artifact],{type:"text/markdown;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download="acquis-capitaliser.md";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)});
$("sparkie-open").addEventListener("click",()=>{
 sparkieOpen=!sparkieOpen;
 show("hero",sparkieOpen);
 $("sparkie-open").setAttribute("aria-expanded",String(sparkieOpen));
 $("sparkie-open").textContent=sparkieOpen?"Masquer Sparkie":"Parler à Sparkie";
 if(sparkieOpen){knock();$("spark-knock").focus();}
 else living.clear();
});
function knock(){living.effect("knock");void playKnock();if(quest&&quest.state!=="validated"){living.offer({kind:"discovery",title:"Votre quête",message:"Retrouvez votre quête Capitaliser et ses prochaines étapes.",target:"quest"})}else{living.offer({kind:"help",title:quest?"Retrouvez votre parcours":"Sparkie",message:quest?"Vos quêtes et acquis restent consultables.":"Bonjour ! Vous pouvez me solliciter si vous voulez un coup de main pour la suite.",target:quest?"archive":"help"})}}
$("spark-knock").addEventListener("click",knock);$("spark-test").addEventListener("click",knock);
for(const id of ["quest-archive","library-panel","active-quest"]){for(const event of ["pointerdown","keydown","input"])$(id).addEventListener(event,()=>{lastQuestInteraction=Date.now()})}
function autoFold(){if(folded||quest?.state!=="validated")return;const panels=[$("quest-archive"),$("library-panel")];if(foldDue(Date.parse(quest.history.at(-1).at),Date.now(),lastQuestInteraction,panels.some(p=>p.contains(document.activeElement)))){$("archive-fold").open=false;$("library-fold").open=false;folded=true}}

const topicInfo={
 PORTABILITE:["Travailler sur plusieurs postes","Vous évoquez la mobilité. Comparez les fichiers exportables, le support portable et la synchronisation ; vérifiez la compatibilité, le chiffrement et une sauvegarde indépendante."],
 CONFIDENTIALITE:["Protéger mon projet","Le dialogue évoque la confidentialité. Définissez les données qui peuvent quitter votre appareil et les règles de votre projet avant tout transfert."],
 BUDGET:["Comprendre mes coûts","Le dialogue évoque les dépenses. Comparez les frais d'abonnement, d'API, de matériel et d'énergie ; distinguez coûts existants et supplémentaires."],
 LOCAL:["Explorer une IA locale","Une IA locale peut réduire certains transferts distants. Vérifiez le matériel, le stockage, l'énergie, la qualité et les coûts. Aucun téléchargement ni achat lancé."],
 CONNAISSANCES:["Conserver mes connaissances","Organisez les acquis dans des fichiers ou une base documentaire. Une base locale peut faciliter recherche et historique ; une base distante peut faciliter la synchronisation, avec d'autres contraintes de confidentialité."],
 COLLABORATION:["Organiser le travail commun","Comparez le partage volontaire de fichiers, les projets partagés et Git. Git peut faciliter l'historique et la collaboration ; il reste facultatif."]
};
function announce(message,notice=null){
 if(sparkieOpen&&notice&&living.offer(notice))sound();
 $("new-label").textContent=message;show("new-jump");
 if($("sparkle-mode").value!=="off"){$("new-jump").classList.remove("discovery");void $("new-jump").offsetWidth;$("new-jump").classList.add("discovery");}
}
function renderTopics(){
 const root=$("topics");root.replaceChildren();
 for(const key of topics.filter(k=>!dismissed.includes(k))){
  if(!topicInfo[key])continue;
  const item=document.createElement("details"),summary=document.createElement("summary"),p=document.createElement("p"),b=document.createElement("button");
  summary.textContent=topicInfo[key][0];p.textContent=topicInfo[key][1]+" Si le besoin est ponctuel, continuer sans nouvel outil est une option. Piste issue de mots-clés, à vérifier avec vous.";b.textContent="Masquer cette piste";b.className="quiet";b.addEventListener("click",()=>{dismissed.push(key);renderTopics();saveDraft()});item.append(summary,p,b);root.append(item);
 }
 show("restore-topics",dismissed.length>0);
 $("opportunity").textContent=opportunity==="PROJET"?"Suggestion IA : envisager un projet persistant.":opportunity==="EXPORT"?"Suggestion IA : conserver un cadrage local.":opportunity==="CONTINUER"?"Suggestion IA : approfondir votre idée.":replySeen?"Réponse observée, sans balise de suggestion reconnue.":"Aucun résultat IA vérifié pour le moment.";
 $("turn-label").textContent=turn?"Dernier tour observé : "+turn:"Dialogue non encore vérifié";
}
function renderJournal(){
 show("journal-panel",journalEnabled);const root=$("journal-entries");root.replaceChildren();
 for(const entry of entries){
  const item=document.createElement("details"),summary=document.createElement("summary"),p=document.createElement("p"),history=document.createElement("p"),button=document.createElement("button");
  const state=entry.events.at(-1).state;summary.textContent=(state==="validé"?"Validé · ":"Retiré · ")+entry.text.slice(0,80);p.textContent=entry.text;
  history.textContent=entry.events.map(e=>e.at+" — "+e.state).join("\n");history.className="history";
  button.textContent=state==="validé"?"Retirer la validation":"Réactiver";button.className="secondary";button.disabled=entry.events.length>=100;
  button.addEventListener("click",()=>{if(entry.events.length>=100)return;entry.events.push({state:state==="validé"?"retiré":"validé",at:new Date().toISOString()});renderJournal();saveDraft()});
  item.append(summary,p,history,button);root.append(item);
 }
}
$("new-jump").addEventListener("click",()=>{show("new-jump",false);$("progress-fold").open=true;$("progress-panel").scrollIntoView({block:"start",behavior:"auto"});$("progress-fold").querySelector("summary").focus()});
$("restore-topics").addEventListener("click",()=>{dismissed=[];renderTopics();saveDraft()});
$("journal-enable").addEventListener("click",()=>{journalEnabled=true;renderJournal();$("journal-fold").open=true;$("journal-panel").scrollIntoView({block:"start",behavior:"auto"});saveDraft()});
$("note-add").addEventListener("click",()=>{const text=$("note-text").value.trim();if(!text||entries.length>=30){feedback("Note vide ou limite de 30 notes atteinte ; exportez le journal.");return;}entries.push({text,events:[{state:"validé",at:new Date().toISOString()}]});$("note-text").value="";renderJournal();living.effect("success");saveDraft()});
$("journal-export").addEventListener("click",()=>{const body=entries.map(e=>"## "+e.events.at(-1).state+"\n\n"+e.text+"\n\n"+e.events.map(x=>"- "+x.at+" — "+x.state).join("\n")).join("\n\n");if(!body)return;const url=URL.createObjectURL(new Blob(["# Journal de progression\n\n"+body],{type:"text/markdown;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="journal-progression.md";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)});
$("keywords").addEventListener("change",()=>{if(!$("keywords").checked){topics=[];dismissed=[];renderTopics()}saveDraft();if(observing)refreshEnvironment()});
$("sparkle-mode").addEventListener("change",()=>{document.documentElement.dataset.sparkle=$("sparkle-mode").value;browser.storage.local.set({questSparkleMode:$("sparkle-mode").value}).catch(()=>{})});
function diagnostic(code,detail=""){const node=$("launch-diagnostic");node.textContent=code+(detail?" · "+detail:"");show("diagnostic-panel");}
let unboundConsent=null, ideaEditRevision=null, titleEditBase=null, consentChange=0;
const draftConflicts=new Set();
const conflictMessage="Conflit de sauvegarde. Votre saisie reste dans cette session Firefox. Relisez la fiche avant de la modifier.";
function draftStatus(message){
 $("draft-state").textContent=draftConflicts.size?conflictMessage:message;
 if(draftConflicts.size)feedback(conflictMessage);
 else if($("feedback").textContent===conflictMessage)feedback("");
}
const persistentKey="questPersistentIdea";

function saveDraft(editField=null){
 if(!ready||privateWindow||!draftKey)return Promise.resolve();
 const data=normalizeDraft({quest,idea:$("idea").value,dialogueTitle:$("dialogue-name").value,prepared:!!prompt,persistIdea:$("persist-idea").checked,prompt,cadrage:$("cadrage").value,metrics:$("metrics").checked,started,replyChars,acceptance:$("acceptance").value,progress:!$("progress-panel").hidden,replySeen,turn,opportunity,topics,dismissed,boundPath,entries,journalEnabled,reviewOfferedFor,keywordsEnabled:$("keywords").checked,tabId:ownedTabId});
 // Queued snapshots carry the authority observed when the user made the edit.
 const consent=unboundConsent,editBasis=ideaEditRevision,titleBasis=titleEditBase;
 const link=lookup(storedRegistry,"idea",routeFromPath(data.boundPath));
 saveQueue=saveQueue.catch(()=>{}).then(async()=>{
  const writeSession=()=>browser.storage.session.set({[draftKey]:{...data,
   ficheRevision:editBasis?.revision||null,draftConflicts:[...draftConflicts]}});
  await writeSession();
  const previousConflict=draftConflicts.has(editField);
  const route=routeFromPath(data.boundPath);
  let kept=false;
  if(route&&registryReady){
   let ideaAccepted,titleAccepted,conflict=false;
   const next=await mutateRegistry(reg=>{
    const old=lookup(reg,"idea",route);
    if(!link||!old||link.linkRevision!==old.linkRevision){
     conflict=editField==="title"||editField==="idea"&&data.persistIdea;
     return reg;
    }
    const stage=stageFrom({prepared:data.prepared,replySeen:data.replySeen,capitalized:data.quest?.state==="validated"});
    const updated={...old,stage:mergeStage(old.stage,stage,data.quest?.state==="withdrawn")};
    const idea=data.idea.trim(),title=cleanDialogueTitle(data.dialogueTitle);
    if(editField==="idea"&&data.persistIdea&&idea){
     if(old.fiche&&idea===old.fiche.current)ideaAccepted=old;
     else if(old.fiche&&editBasis?.route===old.route&&editBasis.revision===(old.ficheRevision||null)){
      updated.fiche={...old.fiche,current:idea};
      updated.ficheRevision=crypto.randomUUID();
      ideaAccepted=updated;
     }else conflict=true;
    }
    if(editField==="title"&&title){
     if(title===old.title)titleAccepted=old;
     else if(titleBasis?.route===old.route&&titleBasis.title===old.title){
      updated.title=title;
      titleAccepted=updated;
     }else conflict=true;
    }
    return put(reg,updated);
   });
   if(ideaAccepted){
    const revision=ideaAccepted.ficheRevision||null;
    if(editBasis)editBasis.revision=revision;
    else if(sameConversation(currentRoute(),ideaAccepted.route))setIdeaEditBasis(ideaAccepted);
   }
   if(titleAccepted&&titleBasis)titleBasis.title=titleAccepted.title;
   if(conflict)draftConflicts.add(editField);
   else if(ideaAccepted||titleAccepted)draftConflicts.delete(editField);
   const saved=lookup(next,"idea",route);
   kept=data.persistIdea&&!!saved?.fiche;
  }else if(!route&&data.persistIdea&&consent){
   await withRegistryLock(async()=>{
    const saved=(await browser.storage.local.get(persistentKey))[persistentKey];
    if(saved?.consent!==consent||saved.boundPath)return;
    await browser.storage.local.set({[persistentKey]:{idea:data.idea,dialogueTitle:data.dialogueTitle,boundPath:null,consent}});
    kept=true;
   });
  }
  if(draftConflicts.has(editField)!==previousConflict)await writeSession();
  draftStatus(kept?"Idée conservée sur cet appareil.":"Idée conservée pendant cette session Firefox.");
 }).catch(()=>{$("draft-state").textContent="Sauvegarde non confirmée. Copiez votre idée avant de quitter.";});
 return saveQueue;
}
function restoreDraft(data){
 const d=normalizeDraft(data);if(!d)return;
 quest=d.quest;renderQuest();
 $("idea").value=d.idea;$("dialogue-name").value=d.dialogueTitle;refreshIdeaExcerpt();$("cadrage").value=d.cadrage;$("metrics").checked=d.metrics;
 started=d.started;reviewOfferedFor=d.reviewOfferedFor;replyChars=d.replyChars;$("acceptance").value=d.acceptance;replySeen=d.replySeen;ownedTabId=d.tabId;turn=d.turn;opportunity=d.opportunity;topics=d.topics;dismissed=d.dismissed;boundPath=d.boundPath?.replace(/\/$/,"")||null;entries=d.entries;journalEnabled=d.journalEnabled;$("keywords").checked=d.keywordsEnabled;renderTopics();renderJournal();
 if(d.prepared){
  prompt=d.prompt||buildPrompt(d.idea,{os,presence:$("sparkle-mode").value});$("preview").value=prompt;living.stage(d.replySeen?"reply":"prepared");show("idea-panel");setIdeaOpen(false);show("preview-panel");show("env-panel");show("progress-panel",d.progress);show("manual-next",!d.replySeen);show("resume-observe",ownedTabId!==null);$("preview-fold").open=!d.replySeen;if(d.progress)$("progress-fold").open=!d.replySeen;
  renderGuestJourney();
  feedback("Votre idée a été retrouvée. Aucune injection ni observation ne reprend sans votre action.");
 }
 paintMetrics();
}
$("journey-export").addEventListener("click",()=>{
 const status=$("journey-status");
 try{
  const markdown=exportJourney({idea:$("idea").value,dialogueTitle:$("dialogue-name").value,prepared:!!prompt,
   progress:!$("progress-panel").hidden,cadrage:$("cadrage").value,quest,journalEnabled,entries});
  const url=URL.createObjectURL(new Blob([markdown],{type:"text/markdown;charset=utf-8"}));
  const link=document.createElement("a");
  link.href=url;link.download="parcours-bridge.md";link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  status.textContent="Fichier préparé. Vérifiez son emplacement dans les téléchargements.";
 }catch(error){status.textContent=error.message;}
});
const draftIsOccupied=()=>!!($("idea").value.trim()||$("cadrage").value.trim()||prompt||boundPath||quest||entries.length);
$("journey-file").addEventListener("change",async()=>{
 const picker=$("journey-file"),file=picker.files[0],status=$("journey-status");
 picker.value="";
 if(!file)return;
 if(!ready||privateWindow){status.textContent="Rouvrez ce fichier dans une fenêtre Firefox normale où le Bridge est prêt.";return;}
 const occupied="Un parcours est déjà ouvert. Exportez-le avant d’ouvrir ce fichier dans une fenêtre avec un Bridge vide.";
 if(draftIsOccupied()){status.textContent=occupied;return;}
 if(file.size>MAX_JOURNEY_BYTES){status.textContent="Ce fichier dépasse la limite de 4 Mio.";return;}
 try{
  const draft=importJourney(await file.text());
  if(draftIsOccupied()){status.textContent=occupied;return;}
  if(draft.prepared)draft.prompt=buildPrompt(draft.idea,{os,presence:$("sparkle-mode").value,
   identity:crypto.randomUUID().replace(/-/g,"").slice(0,12),title:draft.dialogueTitle||suggestDialogueTitle(draft.idea)});
  restoredReviewedJourney=draft.quest?.state==="validated";
  restoreDraft(draft);
  if(draft.quest?.state==="validated"){
   $("guest-fold").open=true;
   $("guest-title").focus();
  }
  else if(draft.quest){$("active-fold").open=true;$("quest-summary").focus();}
  else if(draft.prepared)$("dialogue-summary").focus();
  else $("idea").focus();
  const restored="Parcours rouvert depuis le fichier. Les connexions et la lecture nécessitent votre action.";
  status.textContent=restored;
  feedback(restored);
  await saveDraft();
 }catch(error){status.textContent=error.message;}
});
$("idea").addEventListener("input",()=>{refreshIdeaExcerpt();saveDraft("idea")});
$("dialogue-name").addEventListener("input",()=>{refreshIdeaExcerpt();saveDraft("title")});
$("cadrage").addEventListener("paste",event=>{
 const field=event.currentTarget;
 const pasted=event.clipboardData?.getData("text/plain").replace(/\r\n?/g,"\n")||"";
 if(field.value.length-(field.selectionEnd-field.selectionStart)+pasted.length>field.maxLength){
  event.preventDefault();
  feedback("Collage refusé au-delà de 30 000 caractères. Gardez votre original et collez un extrait.");
 }
});
$("cadrage").addEventListener("input",()=>{renderGuestJourney();saveDraft();});
$("persist-idea").addEventListener("change",async()=>{
 if(!ready||privateWindow)return;
 const route=currentRoute(),keep=$("persist-idea").checked,idea=$("idea").value.trim();
 const change=++consentChange;
 try{
  if(route){
   if(keep){
    const reg=await mutateRegistry(reg=>{
     const old=lookup(reg,"idea",route);
     if(!old||!idea)throw Error("IDEA_UNAVAILABLE");
     return old.fiche?reg:put(reg,{...old,fiche:{initial:idea,current:idea},ficheRevision:crypto.randomUUID()});
    },(_copy,next)=>({boundPath:new URL(lookup(next,"idea",route).route).pathname}));
    setIdeaEditBasis(lookup(reg,"idea",route));
   }else await withdrawIdea(route);
  }else{
   await withRegistryLock(async()=>{
    if(keep){
     const consent=crypto.randomUUID();
     await browser.storage.local.set({[persistentKey]:{idea,dialogueTitle:$("dialogue-name").value,boundPath:null,consent}});
     unboundConsent=consent;
    }else{
     const saved=(await browser.storage.local.get(persistentKey))[persistentKey];
     if(unboundConsent&&saved?.consent===unboundConsent)await browser.storage.local.remove(persistentKey);
     unboundConsent=null;
    }
   });
  }
  if(change!==consentChange)return;
  $("persist-idea").checked=keep;
  await saveDraft();
 }catch{
  if(change!==consentChange)return;
  $("persist-idea").checked=!keep;
  $("draft-state").textContent="Modification de la conservation locale non confirmée.";
 }
});
$("forget-idea").addEventListener("click",async()=>{
 if(!ready||privateWindow||launching)return;
 const forgottenRoute=currentRoute(),consent=unboundConsent;
 unboundConsent=null;ideaEditRevision=null;titleEditBase=null;draftConflicts.clear();
 hideSparkieLocal();halt();ownedTabId=null;prompt="";restoredReviewedJourney=false;$("guest-access").value="";renderGuestJourney();started=null;replyChars=null;replySeen=false;turn=0;opportunity=null;topics=[];dismissed=[];boundPath=null;observedPath=null;entries=[];journalEnabled=false;quest=null;renderQuest();renderTopics();renderJournal();show("new-jump",false);show("resume-observe",false);$("note-text").value="";
 $("idea").value="";$("dialogue-name").value="";refreshIdeaExcerpt();$("preview").value="";$("cadrage").value="";$("acceptance").value="";$("metrics").checked=false;$("persist-idea").checked=false;
 living.stage("seed");living.clear();reviewOfferedFor=null;show("idea-panel");setIdeaOpen(true);setListenerPanel(false);for(const id of ["preview-panel","env-panel","progress-panel","metrics-panel","diagnostic-panel"])show(id,false);
 await saveQueue.catch(()=>{});
 try{
  await browser.storage.session.remove(draftKey);
  if(forgottenRoute)await withdrawIdea(forgottenRoute,true);
  else if(consent)await withRegistryLock(async()=>{
   const saved=(await browser.storage.local.get(persistentKey))[persistentKey];
   if(saved?.consent===consent)await browser.storage.local.remove(persistentKey);
  });
  $("draft-state").textContent="Idée oubliée dans le Bridge.";
 }catch{$("draft-state").textContent="Effacement non confirmé.";}
 feedback("L’onglet ChatGPT et les fichiers exportés ne sont pas modifiés.");
});
function paintMetrics(){
 if(started===null||!$("metrics").checked){show("metrics-panel",auditDirect);if(living.hasReview())living.clear();return;}
 show("metrics-panel");const now=Date.now();$("elapsed").textContent=Math.max(0,Math.floor((now-started)/1000))+" s";
 // No unsolicited audit or review based solely on elapsed time.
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
  else if(observing&&!allowed){halt();feedback("Permission retirée. Lecture désactivée.");}
 }catch{ $("environment").textContent="État navigateur indisponible."; }finally{envBusy=false;}
}
function clearChatBadges(){const id=tabId;if(id===null)return Promise.resolve();return browser.scripting.executeScript({target:{tabId:id},func:()=>{for(const n of document.querySelectorAll("[data-bjb-q0-original]")){const style=n.dataset.bjbQ0OldStyle;if(style)n.setAttribute("style",style);else n.removeAttribute("style");delete n.dataset.bjbQ0Original;delete n.dataset.bjbQ0OldStyle;}for(const n of document.querySelectorAll("[data-bjb-q0-badge]"))n.remove();}}).catch(()=>{});}
$("chat-badges").addEventListener("change",()=>{if(!$("chat-badges").checked)clearChatBadges();else if(observing)void observe();});
window.addEventListener("pagehide",clearChatBadges);
function halt(){const cleaning=clearChatBadges();epoch++;observing=false;tabId=null;show("stop",false);show("capture",false);show("resume-observe",ownedTabId!==null);$("listener-state").textContent="Lecture désactivée.";$("live-listener").textContent="Dialogue non suivi";$("check-now").disabled=true;if(ready)void refreshDialogueNav();return cleaning;}
async function observe(){
 if(refreshing||!observing||tabId===null)return;
 if(!registryReady){halt();feedback("Stockage des associations indisponible. Suivi arrêté.");return;}
 refreshing=true;const e=epoch,id=tabId;
 try{
  const t=await browser.tabs.get(id);
  if(e!==epoch)return;
  if(!normal(t)||!isChatThread(t.url)||!await browser.permissions.contains({origins:[HOST]})){halt();feedback("L’onglet de travail a changé ou l’accès a été retiré.");return;}
  if(e!==epoch)return;
  const path=new URL(t.url).pathname.replace(/\/$/,"")||"/";
  if((boundPath||observedPath)&&!matchesPath(t.url,boundPath||observedPath)){halt();feedback("Conversation différente : observation arrêtée.");return;}
  if(lookup(storedRegistry,"support","https://chatgpt.com"+path)){halt();return;}
  const res=await browser.scripting.executeScript({target:{tabId:id},func:inspectChat,args:[prompt,$("metrics").checked,false,$("keywords").checked?$("idea").value:"",$("keywords").checked,!!boundPath&&$("chat-badges").checked,cleanDialogueTitle($("dialogue-name").value)||suggestDialogueTitle($("idea").value),path,!!boundPath]});
  if(e!==epoch)return;
  const r=res[0]?.result;
  if(!r){$("listener-state").textContent="Aucun résultat du suivi.";$("live-listener").textContent=$("listener-state").textContent;return;}
  const listenerMessage={
   reply:"Dialogue suivi · réponse détectée.",
   sent:"Dialogue suivi · réponse attendue.",
   generating:"Dialogue suivi · réponse attendue.",
   unmatched:"Message initial non reconnu.",
   "no-user":"Aucun message utilisateur détecté. Si la consigne est encore dans le champ, relisez-la avant de l’envoyer."
  };
  $("listener-state").textContent=listenerMessage[r.code]||"Dialogue suivi · en attente.";
  $("listener-detail").textContent=r.code+" · "+(r.layout||"inconnu")+" · messages "+(r.users??0)+"/"+(r.replies??0)+" · balise "+(r.opportunity||"non reconnue");
  $("live-listener").textContent=r.code==="reply"?"Suivi actif · tour "+r.turn:r.code==="sent"||r.code==="generating"?"Suivi actif · réponse attendue":r.code==="unmatched"?"Message initial non reconnu":r.code==="ambiguous-reply"?"Réponse à vérifier":"Suivi actif · en attente";
  const hint=r.hint==="login-visible"?"Connexion proposée par le site":r.hint==="profile-visible"?"Contrôle de profil visible":"État du compte inconnu";
  $("chat-state").textContent="ChatGPT · "+hint+" · formule non vérifiée.";
  if(r.code==="wrong-page"||((boundPath||observedPath||replySeen)&&r.code==="unmatched")){halt();return}
  if(!boundPath&&path!=="/"&&["sent","generating","reply","ambiguous-reply"].includes(r.code)){
   observedPath=path;
   halt();
   supportStatus("Chat reconnu. Connectez-le dans Chats connectés pour pouvoir reprendre la lecture.");
   return;
  }
  if(["sent","generating","reply","ambiguous-reply"].includes(r.code)&&r.capitaliserProposalTurn&&!quest)questChange("propose","chat",r.capitaliserProposalTurn);
  if(quest&&["proposed","deferred"].includes(quest.state)&&r.capitaliserAcceptedTurn>quest.history.at(-1).turn){if(questChange("accept","chat",r.capitaliserAcceptedTurn)){living.clear();$("active-fold").open=true;$("active-quest").scrollIntoView({block:"start"});feedback("Acceptation explicite détectée · quête Capitaliser active.")}}
  if(r.code==="reply"){
   const previous=turn,oldOpportunity=opportunity,oldTopics=topics.length,oldChars=replyChars;
   turn=r.turn||1;opportunity=r.opportunity||null;topics=[...new Set([...topics,...($("keywords").checked?(r.keywords||[]):[])])];
   living.stage("reply");show("progress-panel");show("capture");show("manual-next",false);if(!replySeen)$("progress-fold").open=false;replySeen=true;
   if($("metrics").checked&&Number.isFinite(r.replyChars))replyChars=r.replyChars;
   if(previous!==turn||oldOpportunity!==opportunity||topics.length!==oldTopics){
    renderTopics();
    const newTopics=topics.length>oldTopics;
    if(newTopics||oldOpportunity!==opportunity||previous===0){const notice=opportunityNotice({opportunity,topicsAdded:newTopics,firstReply:previous===0});if(notice&&!(opportunity==="EXPORT"&&quest))announce(newTopics?"Nouvelle piste découverte":"Explorer la suite",notice);}
    else living.effect("beam");
    feedback("Réponse détectée. Les propositions restent facultatives.");saveDraft();
   }else if(oldChars!==replyChars){saveDraft()}
  }
 }catch{if(e===epoch){$("listener-state").textContent="Lecture indisponible · réessai possible.";$("live-listener").textContent=$("listener-state").textContent;}}
 finally{refreshing=false;paintMetrics();}
}
$("resume-observe").addEventListener("click",async()=>{
 if(!ready||privateWindow||!registryReady||!prompt||!boundPath||launching||supportBusy)return;
 try{
  if(!await browser.permissions.request({origins:[HOST]}))return;
  let t=ownedTabId===null?null:await browser.tabs.get(ownedTabId).catch(()=>null);
  if(boundPath&&(!normal(t)||!sameConversation(t.url,currentRoute())))t=await retrieveSavedTab("idea",currentRoute());
  if(!normal(t)||!isChatThread(t.url)||((boundPath||observedPath)&&!matchesPath(t.url,boundPath||observedPath)))throw Error();
  ownedTabId=t.id;tabId=t.id;observing=true;show("stop");show("resume-observe",false);$("check-now").disabled=false;$("listener-state").textContent="Vérification du dialogue…";renderDialogueNav();await saveDraft();await refreshEnvironment();
 }catch{feedback("Onglet d'origine indisponible. Reprenez le dialogue manuellement.")}
});
$("check-now").addEventListener("click",()=>{if(observing)observe();else feedback("Reprenez d’abord le suivi du dialogue.")});
$("prepare").addEventListener("click",()=>{
 try{$("transfer-status").textContent="";const firstPreparation=!prompt;prompt=buildPrompt($("idea").value,{os,presence:$("sparkle-mode").value,identity:crypto.randomUUID().replace(/-/g,"").slice(0,12),title:cleanDialogueTitle($("dialogue-name").value)||suggestDialogueTitle($("idea").value)});$("preview").value=prompt;living.stage("prepared");living.effect("prepare");show("idea-panel");setIdeaOpen(false);show("preview-panel");$("preview-fold").open=true;show("env-panel");feedback("Votre message est prêt. Vous décidez de la suite.");if(firstPreparation)showSparkieLocal();renderGuestJourney();saveDraft();refreshEnvironment();}
 catch(e){feedback(e.message);}
});
$("edit").addEventListener("click",()=>{if(launching)return;hideSparkieLocal();halt();ownedTabId=null;observedPath=null;refreshIdeaExcerpt();turn=0;opportunity=null;topics=[];dismissed=[];show("resume-observe",false);show("new-jump",false);prompt="";restoredReviewedJourney=false;$("guest-access").value="";renderGuestJourney();started=null;replyChars=null;replySeen=false;$("metrics").checked=false;$("preview").value="";$("acceptance").value="";living.stage("seed");living.clear();reviewOfferedFor=null;show("preview-panel",false);show("manual-next",false);show("progress-panel",false);show("metrics-panel",false);show("env-panel",false);setListenerPanel(false);show("diagnostic-panel",false);show("idea-panel");setIdeaOpen(true);$("idea").focus();feedback("");saveDraft();});
$("metrics").addEventListener("change",()=>{started=$("metrics").checked?Date.now():null;reviewOfferedFor=null;replyChars=null;paintMetrics();saveDraft()});
$("acceptance").addEventListener("change",()=>{paintMetrics();saveDraft()});
async function fillNewDialogue(id,message,stillValid=()=>true,onProbe=()=>{}){
 let result="not-ready",last={};
 for(let i=0;i<30;i++){
  if(!stillValid()||!await browser.permissions.contains({origins:[HOST]}))return {result:"revoked",last};
  const current=await browser.tabs.get(id);
  if(!normal(current))return {result:"tab-changed",last};
  if(current.url==="about:blank"){await sleep(500);continue;}
  if(current.url&&isChatRoot(current.url)){
   onProbe(i);
   try{const rows=await browser.scripting.executeScript({target:{tabId:id},func:fillComposer,args:[message]});last=rows[0]?.result||{};result=last.code||"no-result";}
   catch{result="script-error";}
   if(result==="filled"){
    // The provider may replace the editor during hydration. Never insert twice.
    await sleep(500);
    if(!stillValid()||!await browser.permissions.contains({origins:[HOST]}))return {result:"revoked",last};
    const live=await browser.tabs.get(id);
    if(!normal(live)||!isChatRoot(live.url))return {result:"tab-changed",last};
    try{
     const check=await browser.scripting.executeScript({target:{tabId:id},func:fillComposer,args:[message,true]});
     if(check[0]?.result?.code!=="filled")result="not-retained";
    }catch{result="not-confirmed";}
    break;
   }
   if(!["not-ready","no-result"].includes(result))break;
  }else if(current.status==="complete"&&current.url){result="wrong-page";break}
  else result="url-unavailable";
  await sleep(500);
 }
 return {result,last};
}
function transferStatus(text,manual=false){
 $("transfer-status").textContent=text;
 if(manual)$("prepare-options").open=true;
}
async function prepareInTab(reuse){
 if(!ready||!prompt||launching||supportBusy||windowId===null||privateWindow)return;
 if(!registryReady){feedback("Stockage indisponible : utilisez la copie manuelle.");return;}
 if(currentRoute()){feedback("Ce chat est déjà connecté.");return;}
 launching=true;$("launch").disabled=true;$("retry-active").disabled=true;$("edit").disabled=true;
 halt();replySeen=false;
 if(boundPath){$("persist-idea").checked=false;ideaEditRevision=null;}
 boundPath=null;observedPath=null;refreshIdeaExcerpt();turn=0;opportunity=null;topics=[];dismissed=[];const e=epoch;
 let copied=false;
 transferStatus("Autorisation de Firefox en attente…");
 diagnostic("Q0_PERMISSION","Demande d’autorisation");
 try{
  // Must run in the direct user gesture.
  const allowed=await browser.permissions.request({origins:[HOST]});
  if(!allowed){diagnostic("Q0_DENIED");transferStatus("Accès refusé. Vous pouvez copier le message manuellement.",true);return}
  const win=await browser.windows.get(windowId);
  if(win.incognito){diagnostic("Q0_PRIVATE");return}
  if(!reuse){
   try{await navigator.clipboard.writeText(prompt);copied=true;}catch{/* Manual copy remains available. */}
  }
  transferStatus((copied?"Message copié. ":"")+"Recherche du champ ChatGPT…");
  let t;
  if(reuse){
   t=(await browser.tabs.query({windowId,active:true}))[0];
   if(!normal(t)||!Number.isInteger(t.id)||t.id===supportTabId||!isChatRoot(t.url)){diagnostic("Q0_ACTIVE_NOT_ROOT");transferStatus("Sélectionnez un chat ChatGPT vide puis réessayez.",true);return;}
  }else{
   diagnostic("Q0_OPEN","Ouverture de ChatGPT");
   t=await browser.tabs.create({windowId,url:"https://chatgpt.com/",active:true});
  }
  if(!normal(t)||!Number.isInteger(t.id)){diagnostic("Q0_TAB_INVALID");return;}
  ownedTabId=t.id;await saveDraft();
  const {result,last}=await fillNewDialogue(t.id,prompt,()=>e===epoch,i=>diagnostic("Q0_PROBE","Recherche du champ de discussion ("+(i+1)+"/30)"));
  if(e!==epoch){transferStatus("Préparation interrompue. Vérifiez le chat ouvert.",true);return;}
  diagnostic("Q0_"+result.toUpperCase().replace(/-/g,"_"),Number.isInteger(last.count)?"Champs compatibles : "+last.count:"");
  if(result!=="filled"){
   const help=copied?"Message copié. Si le champ est vide, collez avec Ctrl+V ou ⌘V.":"Utilisez « Copier le message » ci-dessous si le champ est vide.";
   transferStatus("Insertion non confirmée ("+result+"). "+help+" Vérifiez le texte avant envoi.",true);
   show("manual-next");return;
  }
  show("manual-next");
  transferStatus("Texte détecté dans le chat. Relisez-le et envoyez-le vous-même. Une fois la conversation créée, cliquez sur « Connecter ce chat ».");
  living.effect("beam");feedback("Message prérempli. Relisez-le puis cliquez vous-même sur Envoyer dans ChatGPT.");
  await saveDraft();await refreshEnvironment();
 }catch{diagnostic("Q0_BROWSER_ERROR");transferStatus("Ouverture ou insertion impossible. "+(copied?"Message copié.":"Copie manuelle disponible."),true)}
 finally{launching=false;$("launch").disabled=privateWindow;$("retry-active").disabled=privateWindow;$("edit").disabled=false;renderDialogueNav();void refreshDialogueNav();}
}
$("launch").addEventListener("click",()=>prepareInTab(false));
$("retry-active").addEventListener("click",()=>prepareInTab(true));
$("copy-idea-marker").addEventListener("click",async()=>{
 const marker=preparedIdeaMarker(prompt);
 if(!marker){feedback("Préparez un nouveau message pour obtenir un repère de rattachement.");return;}
 try{
  await navigator.clipboard.writeText(marker);
  feedback("Repère copié. Envoyez-le seul dans le dialogue existant, puis cliquez sur Associer le dialogue principal actif.");
 }catch{feedback("Copie indisponible.");}
});
$("manual").addEventListener("click",async()=>{if(!prompt)return;try{await navigator.clipboard.writeText(prompt);transferStatus("Message copié. Collez-le dans un champ vide puis envoyez-le vous-même.");show("progress-panel")}catch{$("message-view").open=true;$("preview").focus();$("preview").select();transferStatus("Copie indisponible. Copiez le texte sélectionné avec Ctrl+C ou ⌘C.",true)}});
$("open-manual").addEventListener("click",async()=>{try{await browser.tabs.create({windowId:windowId??undefined,url:"https://chatgpt.com/"});show("progress-panel")}catch{feedback("Impossible d’ouvrir ChatGPT.")}});
function offerCapitalisation(){
 show("progress-panel");
 $("progress-fold").open=true;
 living.stage("reply");
 if(!quest){
  questChange("propose","manual");
  $("active-fold").open=true;
  $("quest-summary").focus();
 }else if(quest.state!=="validated"){
  $("active-fold").open=true;
  $("quest-summary").focus();
 }
 feedback("Vous pouvez relire un cadrage, le conserver dans la bibliothèque de cette session et l’exporter en Markdown.");
 saveDraft();
}
$("continue-local").addEventListener("click",()=>{
 $("opportunity").textContent="Vous poursuivez avec votre propre cadrage.";
 offerCapitalisation();
});
$("manual-next").addEventListener("click",()=>{
 $("opportunity").textContent="Vous indiquez avoir obtenu une réponse. Le Bridge ne l’a pas vérifiée.";
 offerCapitalisation();
});
$("stop").addEventListener("click",()=>{halt();feedback("Lecture désactivée. Votre onglet et votre session restent ouverts.")});
$("revoke").addEventListener("click",async()=>{if(launching)return;await halt();try{await browser.permissions.remove({origins:[HOST]});if(await browser.permissions.contains({origins:[HOST]}))throw Error("permission retained");await refreshEnvironment();feedback("Autorisation ChatGPT retirée du Bridge. Le site et vos comptes ne sont pas déconnectés.")}catch{feedback("Retrait non confirmé. Vérifiez les permissions du module dans Firefox.")}});
$("capture").addEventListener("click",async()=>{
 if(!observing||tabId===null||!boundPath)return;
 const e=epoch,id=tabId;
 try{const t=await browser.tabs.get(id);if(!normal(t)||!isChatThread(t.url)||!await browser.permissions.contains({origins:[HOST]})||((boundPath||observedPath)&&!matchesPath(t.url,boundPath||observedPath)))throw Error();
 const res=await browser.scripting.executeScript({target:{tabId:id},func:inspectChat,args:[prompt,false,true,"",false,false,"",new URL(t.url).pathname.replace(/\/$/,""),false]});
 if(e!==epoch)return;const r=res[0]?.result;
 if(r?.code!=="reply"||typeof r.cadrage!=="string")throw Error();
 if($("cadrage").value.trim()){feedback("Un cadrage est déjà présent. Effacez-le volontairement avant une nouvelle récupération.");return;}
 $("cadrage").value=r.cadrage;renderGuestJourney();saveDraft();feedback("Réponse récupérée pour relecture (30 000 caractères maximum). Aucun fichier créé.");
 }catch{feedback("Réponse non récupérable ; vous pouvez coller une synthèse manuellement.")}
});
$("export").addEventListener("click",()=>{const text=$("cadrage").value.trim();if(!text){feedback("Rédigez ou collez d’abord un cadrage.");return;}
 const url=URL.createObjectURL(new Blob(["# Cadrage de mon projet\n\n"+text+"\n"],{type:"text/markdown;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="cadrage-projet.md";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);feedback("Export demandé à Firefox. Vérifiez le fichier téléchargé.");});
$("project-guide").addEventListener("click",()=>show("project-steps",$("project-steps").hidden));
$("env-refresh").addEventListener("click",refreshEnvironment);
function setListenerPanel(open){
 show("listener-panel",open);
 $("listener-shortcut").setAttribute("aria-expanded",String(open));
}
$("listener-shortcut").addEventListener("click",()=>{
 const open=$("listener-panel").hidden;
 setListenerPanel(open);
 if(open)$("listener-title").focus();
});
$("listener-close").addEventListener("click",()=>{
 setListenerPanel(false);
 $("listener-shortcut").focus();
});
$("motion").addEventListener("change",()=>{document.documentElement.dataset.motion=$("motion").checked?"reduce":"auto";browser.storage.local.set({questReducedMotion:$("motion").checked}).catch(()=>{})});
function supportStatus(text){$("dialogue-action-status").textContent=text;}
function showSupport(){show("support-fold");$("support-fold").open=true;renderDialogueNav();$("support-fold").scrollIntoView({block:"nearest"}); }
$("support-fold").addEventListener("toggle",renderDialogueNav);
function currentTitle(){return cleanDialogueTitle($("dialogue-name").value)||suggestDialogueTitle($("idea").value)||"Dialogue principal";}
function routeFromPath(path){return typeof path==="string"?supportRoute("https://chatgpt.com"+path):null;}
function currentRoute(){return routeFromPath(boundPath);}
function matchesPath(url,path){return sameConversation(url,routeFromPath(path));}
function withRegistryLock(fn){return navigator.locks.request("bjb-dialogue-registry-v1",fn);}
function setIdeaEditBasis(entry){ideaEditRevision=entry?.fiche?{route:entry.route,revision:entry.ficheRevision||null}:null;}
function applyRegistry(reg){
 storedRegistry=normalizeRegistry(reg);
 supportSavedRoute=lookup(storedRegistry,"support")?.route||null;
 renderDialogueNav();
}
async function mutateRegistry(fn,updateCopy=null){
 if(privateWindow||!registryReady)throw Error("REGISTRY_UNAVAILABLE");
 return withRegistryLock(async()=>{
  const saved=await browser.storage.local.get([REGISTRY_KEY,"questSupportRoute",persistentKey]),before=validateRegistry(saved[REGISTRY_KEY]);
  const copy=saved[persistentKey];
  const next=validateRegistry(fn(before,copy));
  const support=lookup(next,"support")?.route||null;
  const replacement=updateCopy?.(copy,next);
  if(replacement!==undefined||JSON.stringify(before)!==JSON.stringify(next)||saved.questSupportRoute!==support){
   await browser.storage.local.set({[REGISTRY_KEY]:next,questSupportRoute:support,
    ...(replacement!==undefined?{[persistentKey]:replacement}:{})});
  }
  // Null already removed the contents atomically with the registry update.
  if(replacement===null)await browser.storage.local.remove(persistentKey).catch(()=>{});
  applyRegistry(next);return next;
 });
}
function mainRecord(route,reg,{title,idea,keep}){
 const old=lookup(reg,"idea",route);
 const stage=stageFrom({prepared:!!prompt,replySeen,capitalized:quest?.state==="validated"});
 return {role:"idea",route,title:title||old?.title||"Dialogue principal",
  stage:mergeStage(old?.stage,stage,quest?.state==="withdrawn"),
  linkRevision:old?old.linkRevision:crypto.randomUUID(),
  ...(keep&&idea&&!old?.fiche?{fiche:{initial:idea,current:idea},ficheRevision:crypto.randomUUID()}:{})};
}
function refreshSupportUI(){renderDialogueNav();void refreshDialogueNav();}
let mainPlaceholder=null,supportPlaceholder=null;
function renderDialogueNav(){
 const enabled=ready&&registryReady&&!privateWindow&&windowId!==null;
 const rows=enabled?storedRegistry.entries:[];
 if(sparkieLocalRoute&&!rows.some(entry=>entry.role==="idea"&&sameConversation(entry.route,sparkieLocalRoute)))hideSparkieLocal();
 show("dialogue-nav",!!prompt||rows.length>0);
 show("workspace-tools",!!prompt||rows.length>0);
 show("sparkie-open",rows.length>0||!!quest);
 show("hero",sparkieOpen);
 const current=currentRoute(),activeRoute=supportRoute(navActive?.url);
 const followedRoute=observing?current:null;
 const ideas=rows.filter(e=>e.role==="idea");
 const selected=ideas.find(e=>sameConversation(e.route,current));
 const support=rows.find(e=>e.role==="support");
 const activeEntry=rows.find(e=>sameConversation(e.route,activeRoute));
 $("dialogue-active").textContent=privateWindow?"Connexions indisponibles en fenêtre privée.":!registryReady?"Connexions locales indisponibles.":activeEntry?"Chat actif : "+activeEntry.title:activeRoute?"Chat actif : "+(cleanDialogueTitle(navActive?.title)||"ChatGPT")+" · non connecté":"Sélectionnez un chat ChatGPT pour le connecter.";
 const canRead=enabled&&!!prompt&&!!boundPath;
 show("support-fold",enabled&&(ideas.length>0||!!support||devMode));
 show("listener-shortcut",enabled&&(ideas.length>0||canRead||observing));
 if($("listener-shortcut").hidden)setListenerPanel(false);
 $("listener-chat").textContent=observing?"Chat lu : "+(selected?.title||currentTitle()):selected?"Chat sélectionné : "+selected.title:"";
 $("listener-help").hidden=canRead||observing;
 $("check-now").disabled=privateWindow||!observing;
 show("resume-observe",canRead&&!observing);
 show("check-now",observing);
 show("reading-metrics",observing);
 show("support-retry",enabled&&!support&&supportTabId!==null);
 $("support-retry").disabled=!enabled||!!support||supportTabId===null;
 function updateActiveLabels(){
  if(mainPlaceholder)mainPlaceholder.hidden=!!activeEntry;
  if(supportPlaceholder)supportPlaceholder.hidden=$("support-fold").hidden||!$("support-fold").open;
  for(const [route,{node,label,verify,open,disconnect}] of navStates){
   const active=sameConversation(route,activeRoute);
   open.textContent=active?"Déconnecter ce chat":"Ouvrir ce chat";
   disconnect.hidden=active;
   if(verify)verify.hidden=!!current||!prompt||!active;
   node.textContent=label+(active?" · Actif":"")+(sameConversation(route,followedRoute)?" · Suivi":"");
  }
 }
 const key=JSON.stringify([rows,enabled,current,currentTitle(),supportTabId,launching]);
 if(key===renderedNav){updateActiveLabels();return;}
 navStates.clear();mainPlaceholder=null;supportPlaceholder=null;
 const root=$("dialogue-list");root.replaceChildren();
 function row(entry,role){
  const item=document.createElement("div");item.className="dialogue-entry";
  const name=document.createElement("strong");name.textContent="B! — "+(entry?.title||(role==="support"?"Assistance technique":currentTitle()));
  const state=document.createElement("small");
  if(entry){
   const label="Associé"+(role==="idea"&&entry.stage!=="associé"?" · "+entry.stage:"");
   navStates.set(entry.route,{node:state,label});
  }else state.textContent="Non associé";
  if(entry||role!=="idea"||!ideas.length)item.append(name,state);
  function action(label,fn,disabled=false,parent=item){const b=document.createElement("button");b.type="button";b.className="secondary";b.textContent=label;b.disabled=!enabled||disabled;b.addEventListener("click",fn);parent.append(b);return b;}
  if(entry){
   const disconnect=()=>role==="idea"?forgetStoredMain(entry.route):unlinkSupport(entry.route);
   const actions=navStates.get(entry.route);
   actions.open=action("Ouvrir ce chat",()=>{
    if(sameConversation(entry.route,navActive?.url))void disconnect();
    else void retrieveDialogue(role,entry.route);
   });
   const detail=document.createElement("details"),sum=document.createElement("summary");sum.textContent="Gérer l’association";detail.append(sum);
   actions.disconnect=action("Déconnecter ce chat",()=>void disconnect(),false,detail);
   if(role==="idea"){
    navStates.get(entry.route).verify=action("Vérifier le repère de suivi",()=>void associateMain(entry.route),false,detail);
    if(entry.fiche){const p=document.createElement("p"),label=document.createElement("label"),input=document.createElement("textarea");p.textContent="Question initiale : "+(entry.fiche.initial||"Non conservée");label.textContent="Reformulation actuelle (facultative)";input.value=entry.fiche.current;input.maxLength=4000;input.rows=3;input.setAttribute("aria-label","Reformulation actuelle");detail.append(p,label,input);
     action("Enregistrer la reformulation",async()=>{
      try{
       const reg=await mutateRegistry(reg=>{
        const old=lookup(reg,"idea",entry.route);
        if(!old?.fiche||old.ficheRevision!==entry.ficheRevision)throw Error("FICHE_MODIFIED");
        return put(reg,{...old,fiche:{...old.fiche,current:input.value.trim()},ficheRevision:crypto.randomUUID()});
       });
       if(sameConversation(currentRoute(),entry.route)&&$("persist-idea").checked&&!draftConflicts.has("idea")){
        const updated=lookup(reg,"idea",entry.route);
        $("idea").value=updated.fiche.current;
        setIdeaEditBasis(updated);
        refreshIdeaExcerpt();
       }
       supportStatus("Reformulation conservée localement.");
      }catch{supportStatus("Enregistrement non confirmé. Rouvrez la fiche pour relire son état.");}
     },false,detail);
     action("Retirer le contenu de la fiche",async()=>{
      try{
       await withdrawIdea(entry.route);
       if(sameConversation(entry.route,currentRoute()))await saveDraft();
       supportStatus("Contenu retiré du registre ; liaison conservée.");
      }catch{supportStatus("Retrait non confirmé.");}
     },false,detail);
    }else{const p=document.createElement("p");p.textContent="Question initiale non conservée dans le registre. Retrouvez le dialogue, puis choisissez de conserver sa question initiale localement.";detail.append(p);action("Récupérer et conserver la question initiale",()=>void recoverInitial(entry.route),false,detail);}
   }
   item.append(detail);
  }else if(role==="idea"){
   action("Connecter ce chat",()=>void associateMain(),!!boundPath||launching);
   mainPlaceholder=item;
  }else{
   supportPlaceholder=item;
   action("Connecter comme assistance",()=>void associateSupport());
   if(Number.isInteger(supportTabId)){action("Retrouver l’onglet en attente",()=>void retrievePendingSupport());action("Annuler l’attente",()=>void unlinkSupport());}
   else action("Créer une assistance",()=>void prepareSupport());
  }
  root.append(item);
 }
 if(!selected)row(null,"idea");
 for(const entry of ideas.reverse())row(entry,"idea");
 row(support,"support");
 updateActiveLabels();
 renderedNav=key;

}
let navEpoch=0;
async function refreshDialogueNav(){
 renderDialogueNav();
 const seq=++navEpoch;
 if(!ready||privateWindow||windowId===null)return;
 const active=await browser.tabs.query({windowId,active:true}).then(t=>t[0],()=>null);
 if(seq!==navEpoch)return;
 navActive=normal(active)?active:null;
 renderDialogueNav();
}
async function retrieveDialogue(role,route){
 if(!registryReady||privateWindow)return;
 try{
  const t=await retrieveSavedTab(role,route);
  if(!t){supportStatus("Association introuvable. Associez le dialogue existant ; aucun chat créé.");return;}
  supportStatus("Adresse associée ouverte. Contenu et compte à vérifier ; aucun préremplissage.");void refreshDialogueNav();
 }catch(error){supportStatus(error.message==="TAB_ADDRESS_UNAVAILABLE"
  ?"Firefox masque des adresses d’onglets. Sélectionnez le dialogue déjà ouvert, ou fermez les onglets concernés avant de réessayer."
  :"Dialogue indisponible. Aucun nouveau chat vide créé.");}
}
async function retrievePendingSupport(){
 try{
  const id=supportTabId;
  if(!Number.isInteger(id)||supportSavedRoute)throw Error();
  const tab=await browser.tabs.get(id);
  if(!normal(tab)||(!isChatRoot(tab.url)&&!supportRoute(tab.url))||supportSavedRoute||supportTabId!==id)throw Error();
  await browser.tabs.update(id,{active:true});
  supportStatus("Onglet en attente retrouvé ; associez-le après vérification.");
 }catch{supportStatus("Onglet en attente introuvable. Associez le dialogue technique actif.");}
}
async function recoverInitial(route){
 if(!registryReady||privateWindow)return;
 try{
  if(!await browser.permissions.request({origins:[HOST]})){supportStatus("Autorisation refusée ; aucun texte conservé.");return;}
  const before=lookup(storedRegistry,"idea",route);
  const t=(await browser.tabs.query({windowId,active:true}))[0];
  if(!before||!normal(t)||!sameConversation(t.url,route)){supportStatus("Ouvrez d’abord ce chat.");return;}
  const probe=(await browser.scripting.executeScript({target:{tabId:t.id},func:inspectIdeaOpening,args:["",true,supportRoute(t.url)]}))[0]?.result;
  const live=(await browser.tabs.query({windowId,active:true}))[0];
  if(!probe?.matched||!probe.initial||!normal(live)||live.id!==t.id||supportRoute(live.url)!==supportRoute(t.url)){supportStatus("Question initiale non vérifiée. Aucune copie conservée.");return;}
  const reg=await mutateRegistry(reg=>{
   const old=lookup(reg,"idea",route);
   if(!old||old.linkRevision!==before.linkRevision||old.ficheRevision!==before.ficheRevision)throw Error("FICHE_MODIFIED");
   return old.fiche?reg:put(reg,{...old,fiche:{initial:probe.initial,current:probe.initial},ficheRevision:crypto.randomUUID()});
  });
  if(sameConversation(currentRoute(),route)){
   $("persist-idea").checked=true;
   setIdeaEditBasis(lookup(reg,"idea",route));
  }
  supportStatus("Question initiale conservée localement. Aucun suivi ni envoi automatique.");
 }catch{supportStatus("Récupération non confirmée.");}
}
async function withdrawIdea(route,unlink=false){
 await mutateRegistry(reg=>{
  const old=lookup(reg,"idea",route);
  if(!old)return reg;
  return unlink?drop(reg,route):put(reg,{...old,fiche:null,ficheRevision:crypto.randomUUID()});
 },saved=>sameConversation(routeFromPath(saved?.boundPath),route)?null:undefined);
 if(sameConversation(currentRoute(),route)){
  $("persist-idea").checked=false;
  ideaEditRevision=null;
  if(unlink){await halt();boundPath=null;observedPath=null;ownedTabId=null;}
 }
}
async function forgetStoredMain(route){
 try{
  if(!route)return;
  await withdrawIdea(route,true);
  await saveDraft();refreshIdeaExcerpt();supportStatus("Chat déconnecté du Bridge.");
 }catch{supportStatus("Retrait non confirmé.");}
}
function setDevMode(enabled){devMode=enabled===true;$("dev-mode").checked=devMode;show("dev-tools",devMode);}
$("dev-mode").addEventListener("change",async()=>{if(!ready||privateWindow){setDevMode(false);return;}const previous=devMode;setDevMode($("dev-mode").checked);try{await browser.storage.local.set({questDevMode:devMode});}catch{setDevMode(previous);feedback("Préférence développeur non enregistrée.");}});
$("dev-support").addEventListener("click",showSupport);
$("dev-diagnostics").addEventListener("click",()=>{goPanel("listener-panel","listener-fold");$("diagnostic-fold").open=true;});
$("dev-copy").addEventListener("click",async()=>{if(!devMode)return;const code=String($("launch-diagnostic").textContent||"").match(/^Q0_[A-Z0-9_]+/)?.[0]||"NON_MESURE";const report=["BAW Journal Bridge "+browser.runtime.getManifest().version,"Système : "+os,"Suivi : "+(observing?"actif":"arrêté"),"Réponse observée : "+(replySeen?"oui":"non"),"Diagnostic : "+code,"Quête : "+(quest?.state||"aucune")].join("\n");try{await navigator.clipboard.writeText(report);$("dev-status").textContent="État copié. Aucun texte de projet, URL ou jeton.";}catch{$("dev-status").textContent="Copie indisponible.";}});

async function supportAction(fn,onError=null){if(!ready||privateWindow||!registryReady||supportBusy)return;supportBusy=true;try{await navigator.locks.request("baw-agent-drafts",fn);}catch{supportStatus(onError?onError():"Action impossible ; aucune confirmation supplémentaire.");}finally{supportBusy=false;}}
async function readDialogueContext(){
 const saved=await browser.storage.local.get([REGISTRY_KEY,"routes"]);
 const registry=validateRegistry(saved[REGISTRY_KEY]);
 saved.questSupportRoute=lookup(registry,"support")?.route||null;
 return saved;
}
let pendingEpoch=0;
async function refreshPendingSupport(){
 const seq=++pendingEpoch;
 const key="q000SupportTab:"+windowId;
 const pending=(await browser.storage.session.get(key))[key];
 const tab=Number.isInteger(pending)?await browser.tabs.get(pending).catch(()=>null):null;
 if(seq!==pendingEpoch)return;
 supportTabId=!supportSavedRoute&&normal(tab)&&(!tab.url||tab.status==="loading"||isChatRoot(tab.url)||supportRoute(tab.url))?tab.id:null;
 renderDialogueNav();
}
async function rememberSupportTab(id){
 ++pendingEpoch;supportTabId=id;try{await browser.storage.session.set({["q000SupportTab:"+windowId]:id});}catch{supportStatus("Onglet ouvert ; mémorisation de session indisponible.");}
}
async function retrieveSavedTab(role,route){
 if(!supportRoute(route))return null;
 return navigator.locks.request("bjb-dialogue-registry-v1",async()=>{
  const { [REGISTRY_KEY]: raw }=await browser.storage.local.get(REGISTRY_KEY);
  const entry=lookup(validateRegistry(raw),role,route);
  if(!entry)return null;
  const tabs=(await browser.tabs.query({windowId})).filter(normal);
  let addressUnavailable=tabs.some(t=>!t.url);
  for(const candidate of tabs){
   if(supportRoute(candidate.url)!==entry.route)continue;
   const live=await browser.tabs.get(candidate.id).catch(()=>null);
   if(normal(live)&&supportRoute(live.url)===entry.route)return browser.tabs.update(live.id,{active:true});
   if(normal(live)&&!live.url)addressUnavailable=true;
  }
  if(addressUnavailable&&!await browser.permissions.contains({origins:[HOST]}))throw Error("TAB_ADDRESS_UNAVAILABLE");
  return browser.tabs.create({windowId,url:entry.route,active:true});
 });
}
async function prefillSupport(id){
 const {result}=await fillNewDialogue(id,SUPPORT_PROMPT,()=>supportTabId===id&&!supportSavedRoute);
 supportStatus(result==="filled"
  ?"Consigne technique préremplie. Relisez puis envoyez-la vous-même ; associez ensuite le dialogue."
  :"Préremplissage non confirmé ("+result+"). Copie manuelle ou réessai disponible.");
}
function canPrepareSupport(){
 return ready&&!privateWindow&&!supportBusy&&!launching&&registryReady;
}
async function prepareSupport(){
 if(!canPrepareSupport())return;
 if(supportSavedRoute){supportStatus("L’assistance est déjà connectée.");return;}
 if(supportTabId!==null){supportStatus("Une assistance est en attente. Retrouvez ou annulez cet onglet.");return;}
 const allowed=await browser.permissions.request({origins:[HOST]}).catch(()=>false);
 await supportAction(async()=>{
  const saved=await readDialogueContext();
  await refreshPendingSupport();
  if(saved.questSupportRoute||supportTabId!==null){supportStatus("Assistance déjà associée ou en attente.");return;}
  const tab=await browser.tabs.create({windowId,url:"https://chatgpt.com/",active:true});
  if(!normal(tab)||!Number.isInteger(tab.id))throw Error();
  await rememberSupportTab(tab.id);
  refreshSupportUI();
  if(allowed)await prefillSupport(tab.id);
  else supportStatus("Nouvel onglet ouvert sans autorisation de préremplissage. Copiez la consigne manuellement.");
 });
}
async function retrySupport(){
 if(!canPrepareSupport()||supportSavedRoute||supportTabId===null)return;
 const allowed=await browser.permissions.request({origins:[HOST]}).catch(()=>false);
 if(!allowed){supportStatus("Autorisation indisponible. Copiez la consigne manuellement.");return;}
 await supportAction(async()=>{
  const saved=await readDialogueContext();
  await refreshPendingSupport();
  if(saved.questSupportRoute||supportTabId===null){supportStatus("Aucun onglet en attente à préparer.");return;}
  const tab=await browser.tabs.get(supportTabId);
  if(!normal(tab)||tab.id===ownedTabId||!isChatRoot(tab.url)){
   supportStatus("Préremplissage réservé à l’onglet technique vide. Si le dialogue existe, associez-le.");
   return;
  }
  await browser.tabs.update(tab.id,{active:true});
  await prefillSupport(tab.id);
 });
}
$("support-retry").addEventListener("click",retrySupport);
$("support-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(SUPPORT_PROMPT);supportStatus("Consigne générique copiée.");}catch{supportStatus("Copie indisponible.");}});
async function associateSupport(){
 if(!ready||privateWindow||!registryReady||supportBusy)return;
 try{if(!await browser.permissions.request({origins:[HOST]})){supportStatus("Autorisation refusée ; aucune liaison créée.");return;}}catch{supportStatus("Autorisation indisponible.");return;}
 await supportAction(async()=>{
  const saved=await readDialogueContext(),t=(await browser.tabs.query({windowId,active:true}))[0],route=supportCandidate(t,windowId,null,boundPath);
  if(!route||lookup(saved[REGISTRY_KEY],"idea",route)||supportConflict(route,boundPath,saved.routes)){supportStatus("Sélectionnez un dialogue technique distinct de tout dialogue projet.");return;}
  if(saved.questSupportRoute&&!sameConversation(route,saved.questSupportRoute)){supportStatus("Une assistance est déjà associée. Retirez-la avant de la remplacer.");return;}
  const probe=(await browser.scripting.executeScript({target:{tabId:t.id},func:inspectSupportOpening,args:[SUPPORT_PROMPT,route]}))[0]?.result;
  const live=(await browser.tabs.query({windowId,active:true}))[0];
  if(probe!==true||live?.id!==t.id||supportCandidate(live,windowId,null,boundPath)!==route){supportStatus("Consigne initiale non reconnue ou dialogue modifié. Association non effectuée ; réessayez après chargement.");return;}
  await mutateRegistry(reg=>put(reg,{role:"support",route,title:"Assistance technique",stage:"associé"}));supportTabId=null;refreshSupportUI();supportStatus("Dialogue technique reconnu et mémorisé localement.");await browser.storage.session.remove("q000SupportTab:"+windowId).catch(()=>{});
 });
}
async function unlinkSupport(route=null){
 return supportAction(async()=>{
  const clearPending=()=>browser.storage.session.remove("q000SupportTab:"+windowId);
  if(route){
   await mutateRegistry(reg=>lookup(reg,"support",route)?drop(reg,route):reg);
   await clearPending().catch(()=>{});
  }else await clearPending();
  ++pendingEpoch;
  supportTabId=null;
  refreshSupportUI();supportStatus(route?"Chat déconnecté du Bridge.":"Attente annulée. L’onglet reste ouvert.");
 });
}
function mainAssociationRoute(tab,saved){
 const route=normal(tab)?supportRoute(tab.url):null;
 if(!route||(observing&&tabId!==tab.id)||(observedPath&&!matchesPath(route,observedPath))||sameConversation(route,saved.questSupportRoute)||supportConflict(route,null,saved.routes))return null;
 return route;
}
async function associateMain(verifyRoute=null){
 if(!ready||privateWindow||!registryReady||boundPath||launching||supportBusy){
  supportStatus("Connexion indisponible ou déjà en cours. Vérifiez les chats connectés.");return;
 }
 supportStatus("Vérification de l’onglet actif…");
 let phase="autorisation";
 try{
  if(!await browser.permissions.request({origins:[HOST]})){supportStatus("Autorisation refusée ; aucune liaison créée.");return;}
  phase="registre";
  await supportAction(async()=>{
   if(boundPath||launching)return;
   const saved=await readDialogueContext();
   phase="onglet";
   const t=(await browser.tabs.query({windowId,active:true}))[0];
   if(!normal(t)||!t.url){supportStatus("Onglet inaccessible. Vérifiez l’accès de l’extension à ChatGPT dans cette fenêtre Firefox.");return;}
   if(isChatRoot(t.url)||t.url==="about:blank"){
    supportStatus("Conversation sans adresse permanente. Après l’envoi, attendez son ouverture puis cliquez à nouveau sur Connecter ce chat.");return;
   }
   const route=mainAssociationRoute(t,saved);
   if(!supportRoute(t.url)){supportStatus("Adresse de conversation non reconnue. Ouvrez le chat enregistré dans cette fenêtre.");return;}
   if(!route){supportStatus("Sélectionnez le dialogue principal, distinct de l’assistance et des agents.");return;}
   if(verifyRoute&&(!sameConversation(verifyRoute,route)||!lookup(saved[REGISTRY_KEY],"idea",route))){
    supportStatus("Sélectionnez le dialogue à vérifier.");return;
   }
   if(!verifyRoute&&lookup(saved[REGISTRY_KEY],"idea",route)){
    supportStatus("");return;
   }
   const expected=prompt;
   supportStatus("Vérification du repère dans le chat actif…");
   phase="repère";
   async function inspect(func,args){
    const [frame]=await browser.scripting.executeScript({target:{tabId:t.id},func,args});
    if(!frame||frame.error||frame.result===undefined)throw Error("probe-unavailable");
    return frame.result;
   }
   const probe=await inspect(inspectIdeaOpening,[expected,$("persist-idea").checked&&!$("idea").value.trim(),route]);
   const isAssistance=!probe?.matched&&!verifyRoute&&
    await inspect(inspectSupportOpening,[SUPPORT_PROMPT,route])===true;
   phase="autorisation";
   if(!await browser.permissions.contains({origins:[HOST]})){supportStatus("Autorisation retirée ; chat non connecté.");return;}
   phase="onglet";
   const live=(await browser.tabs.query({windowId,active:true}))[0];
   if(!normal(live)||live.id!==t.id||supportRoute(live.url)!==route||prompt!==expected||boundPath){supportStatus("Le chat actif ou la consigne a changé. Relancez la connexion.");return;}
   if(isAssistance){supportStatus("Ce chat est une assistance technique.");return;}
   phase="enregistrement local";
   if(!probe?.matched){
    if(verifyRoute){supportStatus("Repère de lecture non reconnu. Le chat reste connecté.");return;}
    await mutateRegistry(reg=>lookup(reg,"idea",route)?reg:put(reg,{
     role:"idea",route,title:cleanDialogueTitle($("dialogue-name").value||live.title)||currentTitle(),
     stage:"associé",linkRevision:crypto.randomUUID()
    }));
    if(ownedTabId===t.id||tabId===t.id){
     await halt();ownedTabId=null;observedPath=null;await saveDraft();
    }
    $("preview-fold").open=false;
    void refreshDialogueNav();
    supportStatus("Chat connecté. Lecture désactivée.");
    if(lookup(storedRegistry,"idea",route))showSparkieLocal(route);
    return;
   }
   const inputName=$("dialogue-name").value,inputIdea=$("idea").value;
   const keep=$("persist-idea").checked;
   const idea=inputIdea.trim()||(keep?probe.initial||"":"");
   const title=cleanDialogueTitle(inputName||probe.title||t.title)||suggestDialogueTitle(idea);
   const consent=unboundConsent;
   const granted=saved=>keep&&!!consent&&saved?.consent===consent&&!saved.boundPath;
   const associated=await mutateRegistry(
    (reg,saved)=>put(reg,mainRecord(route,reg,{title,idea,keep:granted(saved)})),
    (saved,next)=>granted(saved)&&lookup(next,"idea",route)?.fiche?
     {boundPath:new URL(lookup(next,"idea",route).route).pathname}:undefined);
   const entry=lookup(associated,"idea",route);
   unboundConsent=null;
   boundPath=new URL(entry.route).pathname;
   setIdeaEditBasis(entry);
   titleEditBase={route:entry.route,title:entry.title};
   draftConflicts.clear();
   $("persist-idea").checked=keep&&!!entry.fiche;
   ownedTabId=t.id;
   if(!inputName&&$("dialogue-name").value===inputName)$("dialogue-name").value=entry.title;
   if(keep&&$("persist-idea").checked&&!inputIdea.trim()&&$("idea").value===inputIdea)$("idea").value=idea;
   refreshIdeaExcerpt();
   $("preview-fold").open=false;
   await saveDraft();
   if(!verifyRoute&&lookup(storedRegistry,"idea",route))showSparkieLocal(route);
   supportStatus(expected&&!probe.later?"Dialogue principal associé. Le suivi reste volontaire.":"Dialogue principal associé pour la navigation seulement ; consigne de suivi non restaurée.");
  },()=> "Connexion non confirmée ("+phase+"). Vérifiez l’accès à ChatGPT et le chat actif avant de réessayer.");
 }catch{supportStatus("Connexion non confirmée ("+phase+"). Vérifiez les permissions Firefox.");}
}
$("main-dialogue-return").addEventListener("click",()=>{if(currentRoute())void retrieveDialogue("idea",currentRoute());});
function openProgressPath(path){show("progress-panel");$("progress-fold").open=true;$("other-paths").open=true;$(path).open=true;$(path).scrollIntoView({block:"start"});}
$("tool-list").addEventListener("click",async event=>{const key=event.target.closest?.("[data-tool]")?.dataset.tool;if(!key||!ready)return;switch(key){
 case "dialogue":goPanel("listener-panel","listener-fold");break;
 case "quests":void openDiscovery("quests");break;
 case "library":void openDiscovery("library");break;
 case "export":openProgressPath("export-path");break;
 case "conservation":$("preferences-fold").open=true;goPanel("conservation-fold","conservation-fold");break;
 case "journal":if(journalEnabled){show("journal-panel");goPanel("journal-panel","journal-fold");}else{show("progress-panel");$("progress-fold").open=true;$("journal-enable").scrollIntoView({block:"start"});$("journal-enable").focus();feedback("Activez volontairement le journal si utile.");}break;
 case "project":openProgressPath("project-path");break;
 case "git":case "ia":try{await saveDraft();await browser.tabs.create({windowId:windowId??undefined,url:browser.runtime.getURL("popup.html")+"?view="+key,active:true});}catch{feedback("Outils historiques indisponibles.");}break;
 case "environment":show("env-panel");goPanel("env-panel","environment-fold");void refreshEnvironment();break;
 case "audit":auditDirect=true;show("metrics-panel");goPanel("metrics-panel","metrics-fold");if(!$("metrics").checked)feedback("Aucune mesure activée. Le bilan reste vide ; choisissez volontairement la mesure dans Mon dialogue IA si utile.");break;
 case "preferences":$("preferences-fold").open=true;$("preferences-fold").scrollIntoView({block:"start"});break;
 case "support":showSupport();break;
 }});
function matchesPersistentDraft(draft,persistent){
 return !!persistent&&persistent.idea===draft.idea&&
  (!persistent.boundPath&&!draft.boundPath||sameConversation(routeFromPath(persistent.boundPath),routeFromPath(draft.boundPath)));
}
function reconcileRegistry(raw){
 let next;
 try{next=validateRegistry(raw);}catch{
  registryReady=false;
  if(observing)void halt();
  applyRegistry(null);
  return;
 }
 registryReady=true;
 const route=currentRoute();
 if(route&&lookup(storedRegistry,"idea",route)?.fiche&&!lookup(next,"idea",route)?.fiche){
  $("persist-idea").checked=false;
  ideaEditRevision=null;
 }
 if(route&&!lookup(next,"idea",route)){
  if(observing)void halt();
  boundPath=null;
  observedPath=null;
  ownedTabId=null;
  $("persist-idea").checked=false;
 }
 applyRegistry(next);
}
async function initializeRegistry(){
 browser.storage.onChanged.addListener((changes,area)=>{
  if(area==="local"&&unboundConsent&&changes[persistentKey]?.oldValue?.consent===unboundConsent&&changes[persistentKey].newValue?.consent!==unboundConsent){
   unboundConsent=null;
   if(!currentRoute())$("persist-idea").checked=false;
  }
  if(area==="local"&&changes[REGISTRY_KEY])reconcileRegistry(changes[REGISTRY_KEY].newValue);
  if((area==="local"&&changes[REGISTRY_KEY])||(area==="session"&&changes["q000SupportTab:"+windowId])){
   void refreshPendingSupport().catch(()=>{});
  }
 });
 await navigator.locks.request("baw-agent-drafts",()=>withRegistryLock(async()=>{
  const keys=[REGISTRY_KEY,"questSupportRoute","questPersistentIdea","routes"];
  const saved=await browser.storage.local.get(keys);
  if(saved[REGISTRY_KEY]!==undefined){
   const reg=validateRegistry(saved[REGISTRY_KEY]);
   const copy=saved[persistentKey];
   if(copy?.boundPath&&typeof copy.idea==="string"){
    const entry=lookup(reg,"idea",routeFromPath(copy.boundPath));
    await browser.storage.local.set({[persistentKey]:entry?.fiche?{boundPath:new URL(entry.route).pathname}:null});
   }
   reconcileRegistry(reg);
   return;
  }
  const all=await browser.storage.session.get(null);
  const localIdea=saved.questPersistentIdea;
  const drafts=Object.entries(all).filter(([key])=>key.startsWith("q000DraftWindow:")).map(([,draft])=>draft);
  if(localIdea?.boundPath)drafts.unshift(localIdea);
  const reserved=route=>Array.isArray(saved.routes)&&saved.routes.some(entry=>sameConversation(entry?.url,route));
  const sameIdeaRoutes=new Set(drafts.filter(draft=>draft?.idea===localIdea?.idea&&draft?.boundPath)
   .map(draft=>conversationId(routeFromPath(draft.boundPath))).filter(Boolean));
  const refused=new Set(drafts.filter(draft=>draft?.persistIdea===false).map(draft=>conversationId(routeFromPath(draft.boundPath))).filter(Boolean));
  const legacy=[];
  for(const draft of drafts){
   const route=draft?.boundPath&&supportRoute("https://chatgpt.com"+draft.boundPath);
   if(!route||reserved(route))continue;
   const keep=!refused.has(conversationId(route))&&(draft===localIdea||matchesPersistentDraft(draft,localIdea)||
    (!!localIdea&&!localIdea.boundPath&&draft.idea===localIdea.idea&&sameIdeaRoutes.size===1));
   legacy.push({role:"idea",route,title:cleanDialogueTitle(draft.dialogueTitle)||suggestDialogueTitle(draft.idea),
    stage:stageFrom({prepared:draft.prepared,replySeen:draft.replySeen,capitalized:draft.quest?.state==="validated"}),
    fiche:keep&&draft.idea?{initial:draft.idea,current:draft.idea}:undefined});
  }
  const next=migrate(null,reserved(saved.questSupportRoute)?null:saved.questSupportRoute,legacy);
  const copiedId=conversationId(routeFromPath(localIdea?.boundPath))||
   (sameIdeaRoutes.size===1?[...sameIdeaRoutes][0]:null);
  const copied=next.entries.find(e=>e.role==="idea"&&e.id===copiedId&&e.fiche);
  const consumed=!!localIdea?.boundPath||!!copied||refused.has(copiedId);
  await browser.storage.local.set({[REGISTRY_KEY]:next,questSupportRoute:lookup(next,"support")?.route||null,
   ...(consumed?{[persistentKey]:copied?{boundPath:new URL(copied.route).pathname}:null}:{})});
  reconcileRegistry(next);
 }));
}
async function boot(){
 try{
  const s=await browser.storage.local.get(["appearance","questReducedMotion","questSparkleMode","questSparkSound","questDevMode"]);
  // Legacy workspace remains explicitly accessible from preferences.
  document.documentElement.dataset.theme=["light","dark"].includes(s.appearance)?s.appearance:"auto";
  $("sparkle-mode").value=["off","discrete","rich"].includes(s.questSparkleMode)?s.questSparkleMode:"discrete";document.documentElement.dataset.sparkle=$("sparkle-mode").value;$("motion").checked=s.questReducedMotion===true;document.documentElement.dataset.motion=$("motion").checked?"reduce":"auto";
  $("spark-sound").checked=s.questSparkSound===true;
  $("edition").textContent=browser.runtime.getManifest().version+(browser.runtime.id.startsWith("lab-")?" · laboratoire":" · alpha");
  os=(await browser.runtime.getPlatformInfo()).os||"inconnu";const win=await browser.windows.getCurrent();windowId=win.id;privateWindow=win.incognito;
  if(privateWindow){$("dev-mode").disabled=true;$("launch").disabled=true;$("retry-active").disabled=true;$("persist-idea").disabled=true;feedback("Fenêtre privée : préremplissage et sauvegarde désactivés.")}
  else {
   draftKey="q000DraftWindow:"+windowId;
   setDevMode(s.questDevMode===true);
   const session=await browser.storage.session.get(draftKey).catch(()=>({}));
   const restored=session[draftKey];
   if(restored){
    restoreDraft(restored);
    for(const field of ["idea","title"]){
     if(Array.isArray(restored.draftConflicts)&&restored.draftConflicts.includes(field))draftConflicts.add(field);
    }
   }
   await initializeRegistry();
   const legacy=(await browser.storage.local.get(persistentKey))[persistentKey];
   if(!restored&&legacy)restoreDraft(legacy);
   const route=currentRoute(),entry=route?lookup(storedRegistry,"idea",route):null;
   if(route&&!entry){boundPath=null;ownedTabId=null;}
   if(!restored&&legacy?.boundPath){
    $("idea").value=entry?.fiche?.current||"";
    $("dialogue-name").value=entry?.title||"";
   }else if(!draftConflicts.has("idea")&&entry?.fiche&&restored?.persistIdea===true&&
     (restored.ficheRevision||null)!==(entry.ficheRevision||null)){
    $("idea").value=entry.fiche.current;
   }
   if(route){
    $("persist-idea").checked=!!entry?.fiche&&(!restored||restored.persistIdea!==false);
    setIdeaEditBasis(entry);
    if(ideaEditRevision&&draftConflicts.has("idea"))ideaEditRevision.revision=restored.ficheRevision||null;
    titleEditBase=entry?{route:entry.route,title:draftConflicts.has("title")?null:entry.title}:null;
   }else if(!restored||restored.persistIdea!==false){
    await withRegistryLock(async()=>{
     const saved=(await browser.storage.local.get(persistentKey))[persistentKey];
     if(!saved||saved.boundPath||restored&&!matchesPersistentDraft(restored,saved))return;
     unboundConsent=saved.consent||crypto.randomUUID();
     if(!saved.consent)await browser.storage.local.set({[persistentKey]:{...saved,consent:unboundConsent}});
     $("persist-idea").checked=true;
    });
   }
   await refreshPendingSupport().catch(()=>{});
   draftStatus($("persist-idea").checked?"Idée conservée sur cet appareil.":"Brouillon repris pendant cette session Firefox.");
  }
  ready=true;$("prepare").disabled=false;refreshIdeaExcerpt();refreshSupportUI();
  if(!$("env-panel").hidden)refreshEnvironment();
  for(const name of ["onActivated","onCreated","onRemoved","onUpdated","onAttached","onDetached"])browser.tabs[name]?.addListener(()=>{if(!$("env-panel").hidden)refreshEnvironment();void refreshDialogueNav();if(!privateWindow&&!supportBusy&&supportTabId!==null)void refreshPendingSupport().catch(()=>{});});
  browser.windows.onCreated?.addListener(()=>{if(!$("env-panel").hidden)refreshEnvironment()});browser.windows.onRemoved?.addListener(()=>{if(!$("env-panel").hidden)refreshEnvironment()});
  browser.permissions.onRemoved?.addListener(()=>{if(!$("env-panel").hidden)refreshEnvironment()});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&observing)observe()});setInterval(()=>{if(document.hidden)return;if(observing)observe();if(started!==null)paintMetrics();autoFold()},3000);
 }catch{ready=true;$("prepare").disabled=false;void refreshDialogueNav();feedback("Certaines informations Firefox sont indisponibles. Le parcours manuel reste accessible.")}
}
boot();
