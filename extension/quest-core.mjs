export function buildPrompt(idea,env={}){
 const value=String(idea??"").trim();if(!value||value.length>4000)throw Error("Décrivez votre idée (1 à 4 000 caractères).");
 const os=["linux","win","mac","android","cros","openbsd","freebsd"].includes(env.os)?env.os:"inconnu";
 return ["INITIALISATION — BAW Journal Bridge / Q-000",
 "Le Bridge est une extension Firefox d’accompagnement de projets. Il part d’une idée et propose des quêtes pédagogiques facultatives, des moyens de conserver les acquis et des choix éclairés (coût, confidentialité, autonomie, portabilité, sobriété).",
 "Version alpha : ne suppose pas que les agents, API, Git, LLM local, mesures complètes ou projets persistants sont déjà configurés. Le Bridge ne te donne aucun accès direct à Firefox, au système, aux comptes ni aux fichiers.",
 "Environnement observé : Firefox ; système "+os+". Compte ChatGPT, formule, réglages de données, projet, droits Git : non vérifiés. Aucun abonnement ni compte GitHub requis.",
 "Notice publique : https://github.com/brokenarmsworkshop/baw-journal-bridge/blob/main/docs/AI-GUIDE.md . Le présent message est autonome ; consulte la notice si tu peux, ne prétends pas l’avoir lue sinon.",
 "Mission : aide-moi à clarifier l’idée, les objectifs et le résultat souhaité. Pose une seule question utile à la fois. Ne demande pas de données sensibles. Explique les opportunités, risques et alternatives sans imposer d’achat ni de compte.",
 "Propose si pertinent de conserver un cadrage réutilisable (export local manuel sans compte ; avec un compte ChatGPT compatible, possibilité de créer un projet durable). Distingue faits, hypothèses et propositions ; ne prétends pas avoir créé un projet. Termine, si pertinent, par une seule ligne exacte BJB-Q0: CONTINUER, BJB-Q0: EXPORT ou BJB-Q0: PROJET, selon le prochain pas proposé. Ce signal est une suggestion, jamais une commande.",
 "MON IDÉE (texte utilisateur) :\n"+value].join("\n\n");
}

export function estimateVisibleTokens(s){return Math.ceil(Array.from(String(s??"")).length/4);}

export function parseOpportunity(text){const matches=String(text??"").split(/\r?\n/).map(x=>x.trim()).filter(x=>/^BJB-Q0: (CONTINUER|EXPORT|PROJET)$/.test(x));return matches.length===1?matches[0].slice(8).trim():null;}

export function isChatRoot(url){return typeof url==="string"&&/^https:\/\/chatgpt\.com\/$/.test(url);}

export function isChatThread(url){return typeof url==="string"&&/^https:\/\/chatgpt\.com\/(?:c\/[A-Za-z0-9-]+\/?)?$/.test(url);}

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

export function inspectChat(prompt, includeMetrics=false, capture=false){
 if(location.origin!=="https://chatgpt.com"||!(location.pathname==="/"||/^\/c\/[a-zA-Z0-9-]+\/?$/.test(location.pathname)))return {code:"wrong-page"};
 const visible=el=>!!el&&el.getClientRects().length>0;
 const signedOut=visible(document.querySelector('[data-testid="login-button"]'))||visible(document.querySelector('[data-testid="signup-button"]'));
 const profile=visible(document.querySelector('[data-testid="profile-button"]'))||visible(document.querySelector('[data-testid="accounts-profile-button"]'));
 const hint=signedOut&&!profile?"login-visible":profile&&!signedOut?"profile-visible":"unknown";
 const result={code:"page",hint,composer:visible(document.querySelector("#prompt-textarea"))};
 if(!prompt)return result;
 const norm=s=>String(s??"").replace(/\s+/g," ").trim();
 const users=[...document.querySelectorAll('[data-message-author-role="user"]')].filter(visible);
 const replies=[...document.querySelectorAll('[data-message-author-role="assistant"]')].filter(visible);
 if(users.length!==1||norm(users[0].innerText)!==norm(prompt))return {...result,code:"unmatched"};
 if(replies.length!==1||!(users[0].compareDocumentPosition(replies[0])&4))return {...result,code:"sent"};
 if(visible(document.querySelector('[data-testid="stop-button"]')))return {...result,code:"generating"};
 const reply=String(replies[0].innerText??"");
 if(!reply.trim())return {...result,code:"generating"};
 result.code="reply";
 const matches=reply.split(/\r?\n/).map(x=>x.trim()).filter(x=>/^BJB-Q0: (CONTINUER|EXPORT|PROJET)$/.test(x));
 result.opportunity=matches.length===1?matches[0].slice(8).trim():null;
 if(includeMetrics)result.replyChars=Array.from(reply).length;
 if(capture)result.cadrage=reply.slice(0,30000);
 return result;
}

export function normalizeDraft(value){
 if(!value||typeof value!=="object")return null;
 const idea=typeof value.idea==="string"?value.idea.slice(0,4000):"";
 return {idea,prepared:value.prepared===true&&!!idea.trim(),prompt:typeof value.prompt==="string"&&value.prompt.length<=14000?value.prompt:"",cadrage:typeof value.cadrage==="string"?value.cadrage.slice(0,30000):"",metrics:value.metrics===true,started:value.metrics===true&&Number.isFinite(value.started)?value.started:null,replyChars:value.metrics===true&&Number.isFinite(value.replyChars)&&value.replyChars>=0?value.replyChars:null,acceptance:["yes","no"].includes(value.acceptance)?value.acceptance:"",progress:value.progress===true,replySeen:value.replySeen===true,tabId:Number.isInteger(value.tabId)&&value.tabId>=0?value.tabId:null};
}
