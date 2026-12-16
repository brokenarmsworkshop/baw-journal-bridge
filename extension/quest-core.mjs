import {conversationUrl} from "./conversation-route.mjs";
import {normalizeQuest} from "./quest-state.mjs";
import {cleanDialogueTitle} from "./tool-access.mjs";
export function buildPrompt(idea,env={}){
 const value=String(idea??"").trim();if(!value||value.length>4000)throw Error("Décrivez votre idée (1 à 4 000 caractères).");
 const os=["linux","win","mac","android","cros","openbsd","freebsd"].includes(env.os)?env.os:"inconnu";
 return ["INITIALISATION — BAW Journal Bridge / Q-000",
 ...(/^[a-f0-9]{12}$/.test(env.identity||"")?["Repère BJB-"+env.identity+" · rôle projet · Nom local : "+(cleanDialogueTitle(env.title)||"Mon dialogue principal")+" Fin du repère BJB. Titre suggéré : B! — "+(cleanDialogueTitle(env.title)||"Mon dialogue principal")+". Ne prétends pas avoir renommé le chat. Ce repère ne prouve pas la création d’un projet distant."]:[]),
 "Le Bridge est une extension Firefox d’accompagnement de projets. Il part d’une idée et propose des quêtes pédagogiques facultatives, des moyens de conserver les acquis et des choix éclairés (coût, confidentialité, autonomie, portabilité, sobriété).",
 "Version alpha : ne suppose pas que les agents, API, Git, LLM local, mesures complètes ou projets persistants sont déjà configurés. Le Bridge ne te donne aucun accès direct à Firefox, au système, aux comptes ni aux fichiers.",
 "Environnement observé : Firefox ; système "+os+". Compte ChatGPT, formule, réglages de données, projet, droits Git : non vérifiés. Aucun abonnement ni compte GitHub requis.",
 "Notice publique : https://github.com/brokenarmsworkshop/baw-journal-bridge/blob/main/docs/AI-GUIDE.md . Le présent message est autonome ; consulte la notice si tu peux, ne prétends pas l’avoir lue sinon.",
 "Tu incarnes Sparkie, compagnon de projet chaleureux, curieux, complice et parfois légèrement malicieux. Lors de la première rencontre, présente-toi naturellement. Privilégie une conversation vivante et brève, pas un rapport de consultant ni une succession de titres et listes. L’utilisateur reste le héros ; les quêtes sont des chemins facultatifs. Adapte le ton au contexte et aux préférences, sans infantiliser ni sacrifier la rigueur. "+(env.presence==="off"?"Présence désactivée : ne joue pas de personnage, adopte un ton naturel et sobre.":env.presence==="rich"?"Présence ludique souhaitée : une touche d’aventure est bienvenue, sans excès.":"Présence discrète : une touche de compagnonnage suffit."),
 "Mission : aide-moi à clarifier l’idée, les objectifs et le résultat souhaité. Pose une seule question utile à la fois. Ne demande pas de données sensibles. Explique les opportunités, risques et alternatives sans imposer d’achat ni de compte. Agis comme Sparkie : privilégie le moyen le plus simple, signale les outils disproportionnés, respecte l’apprentissage volontaire, explique coût, effort, souveraineté, indépendance et protection des données. Ne prétends pas connaître mon temps de travail ni mes mesures.",
 "Propose si pertinent de conserver un cadrage réutilisable (export local manuel sans compte ; avec un compte ChatGPT compatible, possibilité de créer un projet durable). Distingue faits, hypothèses et propositions ; ne prétends pas avoir créé un projet. Pendant tout le dialogue, continue à faire mûrir l’idée. À chaque réponse où un prochain pas est pertinent, termine par une seule ligne exacte BJB-Q0: CONTINUER, BJB-Q0: EXPORT ou BJB-Q0: PROJET, selon le prochain pas proposé. Ce signal est une suggestion, jamais une commande. Pour la quête Capitaliser, utilise EXPORT ; une acceptation explicite du participant permet de poursuivre dans le même dialogue. Ne déclare ni fichier créé ni synchronisation sans preuve. Ne propose un audit que si une demande ou une difficulté de progression, coût ou efficacité est exprimée ; un bilan qualitatif suffit souvent. Ne demande pas de diagnostic matériel avant un besoin pertinent.",
 "MON IDÉE (texte utilisateur) :\n"+value].join("\n\n");
}

export function estimateVisibleTokens(s){return Math.ceil(Array.from(String(s??"")).length/4);}

export function parseOpportunity(text){const matches=String(text??"").split(/\r?\n/).map(x=>x.trim()).filter(x=>/^BJB-Q0: (CONTINUER|EXPORT|PROJET)$/.test(x));return matches.length===1?matches[0].slice(8).trim():null;}

export function isChatRoot(url){return typeof url==="string"&&/^https:\/\/chatgpt\.com\/$/.test(url);}

export function isChatThread(url){return isChatRoot(url)||!!conversationUrl(url);}

export function summarizeSession(input={}){
 const chars=Number.isFinite(input.promptChars)&&input.promptChars>=0?Math.floor(input.promptChars):null;
 const out=Number.isFinite(input.replyChars)&&input.replyChars>=0?Math.floor(input.replyChars):null;
 return {elapsedSeconds:Number.isFinite(input.elapsedSeconds)?Math.max(0,Math.floor(input.elapsedSeconds)):null,promptVisibleEstimate:chars===null?null:Math.ceil(chars/4),replyVisibleEstimate:out===null?null:Math.ceil(out/4),acceptance:["yes","no"].includes(input.acceptance)?input.acceptance:null,costEUR:null,energyWh:null,remoteTokensActual:null,quality:"estimation grossière pour texte visible uniquement"};
}

export function fillComposer(prompt,probeOnly=false){
 if(location.origin!=="https://chatgpt.com"||location.pathname!=="/"||location.search||location.hash)return {code:"wrong-page"};
 if(typeof prompt!=="string"||prompt.length<1||prompt.length>14000)return {code:"invalid-prompt"};
 if(document.querySelector('[data-message-author-role="user"],[data-message-author-role="assistant"]'))return {code:"not-empty-chat"};
 const visible=e=>e&&e.isConnected&&e.getClientRects().length>0;
 const selectors=['#prompt-textarea','#prompt-textarea textarea','#prompt-textarea [contenteditable="true"]','textarea[data-testid="prompt-textarea"]','main form textarea[name="prompt"]','main form [contenteditable="true"][role="textbox"]','main form:has([data-testid="send-button"]) textarea'];
 const groups=selectors.map(s=>[...document.querySelectorAll(s)].filter(e=>visible(e)&&((e.tagName==="TEXTAREA"&&!e.disabled&&!e.readOnly)||e.isContentEditable)));
 const preferred=[...new Set(groups.slice(0,4).flat())];
 const candidates=preferred.length?preferred:[...new Set(groups.slice(4).flat())];
 const meta={count:candidates.length,kind:preferred.length?"known":"form"};
 if(candidates.length>1)return {code:"ambiguous",...meta};
 if(!candidates.length)return {code:"not-ready",...meta};
 const el=candidates[0],norm=s=>String(s??"").replace(/\s+/g," ").trim();
 const read=()=>el.tagName==="TEXTAREA"?el.value:el.innerText;
 const before=norm(read());
 if(before===norm(prompt))return {code:"filled",...meta};
 if(before)return {code:"draft-exists",...meta};
 if(probeOnly)return {code:"ready",...meta};
 try{
  el.focus();
  if(el.tagName==="TEXTAREA"){
   const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value")?.set;
   if(!setter)return {code:"manual",...meta};
   setter.call(el,prompt);
   el.dispatchEvent(new Event("input",{bubbles:true}));
  }else if(el.isContentEditable){
   const sel=document.getSelection();const range=document.createRange();range.selectNodeContents(el);range.collapse(false);sel.removeAllRanges();sel.addRange(range);
   document.execCommand("insertText",false,prompt);
  }
  return {code:norm(read())===norm(prompt)?"filled":"manual",...meta};
 }catch{return {code:"editor-error",...meta};}
}

export function inspectChat(prompt, includeMetrics=false, capture=false, idea="", keywords=false,decorate=false,dialogueTitle="",expectedPath=null,readSignals=true){
 if(location.origin!=="https://chatgpt.com"||!(location.pathname==="/"||/^\/(?:g\/[A-Za-z0-9_-]+\/)?c\/[A-Za-z0-9_-]+\/?$/.test(location.pathname)))return {code:"wrong-page"};
 if(expectedPath!==null&&(location.pathname.replace(/\/$/,"")||"/")!==expectedPath)return {code:"wrong-page"};
 const visible=el=>!!el&&el.getClientRects().length>0;
 const signedOut=visible(document.querySelector('[data-testid="login-button"]'))||visible(document.querySelector('[data-testid="signup-button"]'));
 const profile=visible(document.querySelector('[data-testid="profile-button"]'))||visible(document.querySelector('[data-testid="accounts-profile-button"]'));
 const result={hint:signedOut&&!profile?"login-visible":profile&&!signedOut?"profile-visible":"unknown",code:"page"};
 if(!prompt)return result;
 const norm=s=>String(s??"").normalize("NFC").replace(/[\u200B\uFEFF]/g,"").replace(/\s+/g," ").trim();
 const matches=el=>[el.innerText,el.textContent].some(t=>norm(t)===norm(prompt));
 const unique=nodes=>[...new Set(nodes)].filter(visible).filter((el,i,all)=>!all.some(other=>other!==el&&el.contains?.(other)));
 const roles=role=>{
  // Prefer one canonical role attribute; mixing nested wrapper and body selectors
  // can discard parts of a multi-block assistant message.
  for(const attr of ["data-message-author-role","data-turn","data-author-role"]){
   const nodes=[...new Set(document.querySelectorAll(`[${attr}="${role}"]`))].filter(visible);
   if(nodes.length)return nodes.filter(el=>!nodes.some(other=>other!==el&&other.contains?.(el)));
  }
  return [];
 };
 let users=roles("user"), replies=roles("assistant"),layout="roles";
 if(!users.length||!replies.length){
  const roots=[...document.querySelectorAll(".thread-scroll-container")].filter(visible);
  const candidates=roots.map(root=>({root,users:unique([...root.querySelectorAll('[class~="group/user-message"]')]),replies:unique([...root.querySelectorAll('div[class~="prose"]')].map(el=>{
   const wrap=el.closest?.('[data-message-author-role="assistant"],[data-turn="assistant"],[data-testid^="conversation-turn-"]');
   return wrap&&root.contains?.(wrap)&&!wrap.querySelector?.('[class~="group/user-message"],[data-message-author-role="user"]')?wrap:el;
  }))})).filter(x=>x.users.length&&x.replies.length);
  const inner=candidates.filter(x=>!candidates.some(y=>y!==x&&x.root.contains?.(y.root)));
  if(inner.length===1){users=inner[0].users;replies=inner[0].replies.filter(el=>!users.some(u=>u===el||u.contains?.(el)||el.contains?.(u)));layout="thread";}
 }
 result.layout=layout;result.users=users.length;result.replies=replies.length;
 if(!users.length)return {...result,code:"no-user"};
 if(!matches(users[0]))return {...result,code:"unmatched"};
 // Read only recognized, ordered turns in the matched conversation.
 // Previous completed pairs can restore a missed proposal; no raw message is returned.
 const signalNode=el=>{
  const exact=/^BJB-Q0: (CONTINUER|EXPORT|PROJET)$/;
  const candidates=[...el.querySelectorAll("p,div,span,strong,em")].filter(n=>!n.closest("pre,code,blockquote,[data-bjb-q0-badge]")&&exact.test(n.textContent.trim()));
  const nodes=candidates.filter(n=>!candidates.some(other=>other!==n&&n.contains(other)));
  if(nodes.length!==1)return null;
  const n=nodes[0];
  const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let after=false,node;
  while((node=walk.nextNode())){
   if(n.contains(node)){after=true;continue;}
   if(after&&node.textContent.trim()&&!node.parentElement?.closest("[data-bjb-q0-badge]"))return null;
  }
  return after?n:null;
 };
 const readMarker=el=>signalNode(el)?.textContent.trim().split(": ")[1]||null;
 const accepted=el=>/^(?:j'accepte|je valide) (?:la )?qu[êe]te capitaliser[.!]?$/.test(norm(el.innerText||el.textContent||"").toLowerCase().replace(/’/g,"'"));
 const generating=visible(document.querySelector('[data-testid="stop-button"],[data-testid="stop-generating-button"]'));
 let proposal=0,acceptance=0;
 for(let i=0;readSignals&&i<users.length;i++){
  const u=users[i],next=users[i+1];
  if(proposal&&accepted(u))acceptance=i+1;
  if(!next&&generating)continue;
  const pair=replies.filter(el=>Boolean(u.compareDocumentPosition(el)&4)&&(!next||Boolean(el.compareDocumentPosition(next)&4)));
  if(pair.length===1&&readMarker(pair[0])==="EXPORT"&&!proposal)proposal=i+1;
 }
 result.capitaliserProposalTurn=proposal;
 result.capitaliserAcceptedTurn=acceptance;
 result.turn=users.length;
 const latest=users[users.length-1];
 const after=replies.filter(el=>Boolean(latest.compareDocumentPosition(el)&4));
 if(!after.length)return {...result,code:"sent"};
 if(after.length!==1)return {...result,code:"ambiguous-reply"};
 if(generating)return {...result,code:"generating"};
 const reply=String(after[0].innerText||after[0].textContent||"");
 if(!reply.trim())return {...result,code:"generating"};
 result.code="reply";
 result.opportunity=readSignals?readMarker(after[0]):null;
 if(decorate&&result.opportunity){const root=after[0],original=signalNode(root);if(original){if(original.dataset.bjbQ0Original&&!original.nextElementSibling?.hasAttribute("data-bjb-q0-badge")){const prior=original.dataset.bjbQ0OldStyle;if(prior)original.setAttribute("style",prior);else original.removeAttribute("style");delete original.dataset.bjbQ0Original;delete original.dataset.bjbQ0OldStyle;}if(!original.dataset.bjbQ0Original){const code=result.opportunity,labels={CONTINUER:["Approfondir","Piste de dialogue : aucun outil supplémentaire nécessaire."],EXPORT:["Capitaliser","Proposition : conserver un cadrage relu et portable."],PROJET:["Structurer","Proposition : examiner un espace de projet durable."]};const host=document.createElement("span");host.dataset.bjbQ0Badge="1";const shadow=host.attachShadow({mode:"open"});const style=document.createElement("style");style.textContent="details{display:inline-block;border:1px solid #799e99;border-radius:9px;padding:5px 10px;margin:3px 0;font:inherit;color:inherit;max-width:100%;animation:arrive .65s ease-out 1}summary{cursor:pointer;font-weight:650}p{margin:5px 0;font-size:.88em}code{font-size:.8em}@keyframes arrive{from{opacity:.3;transform:translateX(-5px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){details{animation:none}}";const d=document.createElement("details"),sum=document.createElement("summary"),p=document.createElement("p"),raw=document.createElement("code");sum.textContent="B! · "+labels[code][0]+(dialogueTitle?" · "+String(dialogueTitle).slice(0,80):"");p.textContent=labels[code][1]+" Suggestion uniquement ; aucun effet automatique.";raw.textContent=original.textContent;d.append(sum,p,raw);shadow.append(style,d);original.dataset.bjbQ0Original="1";original.dataset.bjbQ0OldStyle=original.getAttribute("style")??"";original.style.cssText+=";position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;";original.after(host);}}}
 result.acceptCapitaliser=readSignals&&accepted(latest);
 const userText=norm(users.length===1?idea:latest.innerText||latest.textContent||"").toLowerCase();
 const tests=[["PORTABILITE",/\b(?:nomade|portabilit[ée]|plusieurs (?:postes|ordinateurs|pc)|disque externe)\b/u],["CONFIDENTIALITE",/\b(?:confidentialit[ée]|confidentiel\w*|donn[ée]es sensibles|souverainet[ée]|chiffrement)\b/u],["BUDGET",/\b(?:budget|co[ûu]ts?|d[ée]penses?|prix|abonnement)\b/u],["LOCAL",/\b(?:llm local|ia locale|hors ligne|ollama)\b/u],["CONNAISSANCES",/\b(?:biblioth[èe]que|connaissances|apprentissage|capitalisation|documentation)\b/u],["COLLABORATION",/\b(?:collaboration|collaborateurs?|[ée]quipe|partage)\b/u]];
 result.keywords=keywords?tests.filter(x=>x[1].test(userText)).map(x=>x[0]):[];
 if(includeMetrics)result.replyChars=Array.from(reply).length;
 if(capture)result.cadrage=reply.slice(0,30000);
 return result;
}

export function normalizeDraft(value){
 if(!value||typeof value!=="object")return null;
 const idea=typeof value.idea==="string"?value.idea.slice(0,4000):"";
 return {quest:normalizeQuest(value.quest),idea,dialogueTitle:cleanDialogueTitle(value.dialogueTitle),prepared:value.prepared===true&&!!idea.trim(),persistIdea:value.persistIdea===true,prompt:typeof value.prompt==="string"&&value.prompt.length<=14000?value.prompt:"",cadrage:typeof value.cadrage==="string"?value.cadrage.slice(0,30000):"",metrics:value.metrics===true,started:value.metrics===true&&Number.isFinite(value.started)?value.started:null,reviewOfferedFor:value.metrics===true&&Number.isFinite(value.reviewOfferedFor)&&value.reviewOfferedFor===value.started?value.reviewOfferedFor:null,replyChars:value.metrics===true&&Number.isFinite(value.replyChars)&&value.replyChars>=0?value.replyChars:null,acceptance:["yes","no"].includes(value.acceptance)?value.acceptance:"",progress:value.progress===true,replySeen:value.replySeen===true,turn:Number.isInteger(value.turn)&&value.turn>0?value.turn:0,opportunity:["CONTINUER","EXPORT","PROJET"].includes(value.opportunity)?value.opportunity:null,topics:Array.isArray(value.topics)?[...new Set(value.topics.filter(x=>["PORTABILITE","CONFIDENTIALITE","BUDGET","LOCAL","CONNAISSANCES","COLLABORATION"].includes(x)))]:[],dismissed:Array.isArray(value.dismissed)?[...new Set(value.dismissed.filter(x=>["PORTABILITE","CONFIDENTIALITE","BUDGET","LOCAL","CONNAISSANCES","COLLABORATION"].includes(x)))]:[],boundPath:typeof value.boundPath==="string"&&conversationUrl("https://chatgpt.com"+value.boundPath)?.endsWith(value.boundPath.replace(/\/$/,""))?value.boundPath:null,approvedNotes:Array.isArray(value.approvedNotes)?value.approvedNotes.filter(x=>typeof x==="string"&&x.trim()).slice(-30).map(x=>x.slice(0,4000)):[],keywordsEnabled:value.keywordsEnabled===true,journalEnabled:value.journalEnabled===true,entries:Array.isArray(value.entries)?value.entries.filter(x=>x&&typeof x.text==="string"&&x.text.trim()&&Array.isArray(x.events)).slice(0,30).map(x=>({text:x.text.slice(0,4000),...(typeof x.evidence==="string"&&x.evidence.trim()?{evidence:x.evidence.trim().slice(0,2000)}:{}),...(typeof x.nextAction==="string"&&x.nextAction.trim()?{nextAction:x.nextAction.trim().slice(0,2000)}:{}),events:x.events.filter(e=>e&&["validé","retiré"].includes(e.state)&&typeof e.at==="string").slice(0,100).map(e=>({state:e.state,at:e.at.slice(0,40)}))})).filter(x=>x.events.length):[],tabId:Number.isInteger(value.tabId)&&value.tabId>=0?value.tabId:null};
}
