export const SUPPORT_PROMPT="ASSISTANCE TECHNIQUE — BAW Journal Bridge. Aide-moi à diagnostiquer le fonctionnement du Bridge, séparément de mon projet. Demande uniquement des informations techniques nécessaires et anonymisées. Ne demande aucun jeton, mot de passe, contenu privé ou URL de conversation. Ne prétends pas avoir accès au navigateur, aux fichiers, aux comptes ou à Git. Distingue faits observés, hypothèses et tests. Pose une question utile à la fois. Ne produis pas de balise Q-000 ; ce dialogue n’est pas celui de l’idée.";
export function ideaExcerpt(value,max=180){const s=String(value??"").replace(/\s+/gu," ").trim();return s.length>max?s.slice(0,max-1).trimEnd()+"…":s;}
// View adapter; existing storage remains authoritative. No new persistence.
export function dialogueRegistry({ideaTitle="",ideaPath=null,ideaTabId=null,supportPath=null,supportTabId=null,project=null,routes=[],activeTab=null}={}){
 const entries=[];
 const ideaRoute=ideaPath?projectRoute("https://chatgpt.com"+ideaPath):null;
 entries.push({id:"idea",role:"idea",title:cleanDialogueTitle(ideaTitle)||"Mon dialogue principal",route:ideaRoute,tabId:ideaTabId});
 entries.push({id:"support",role:"support",title:"Assistance technique",route:projectRoute(supportPath),tabId:supportTabId});
 // Only actual project associations may be supplied by a future project view.
 if(project!==null&&Array.isArray(routes))for(const r of routes){
  const route=projectRoute(r?.url);
  if(r?.project!==project||!route||entries.some(e=>sameConversation(e.route,route)))continue;
  entries.push({id:"agent:"+String(project)+":"+String(r.role),role:r.role==="A00"?"coordination":"agent",title:cleanDialogueTitle(r.title||r.role)||"Agent",route,tabId:null,project});
 }
 return entries.map(e=>({...e,associated:!!e.route,active:!!activeTab&&(e.route?sameConversation(activeTab.url,e.route):Number.isInteger(e.tabId)&&activeTab.id===e.tabId)}));
}
export function supportRoute(raw){return typeof raw==="string"&&/^https:\/\/chatgpt\.com\/c\/[A-Za-z0-9_-]+\/?$/.test(raw)?raw.replace(/\/$/,""):null;}
export function supportCandidate(tab,windowId,ideaTabId,ideaPath){if(!tab||tab.incognito||!Number.isInteger(tab.id)||tab.windowId!==windowId||tab.id===ideaTabId)return null;const route=supportRoute(tab.url);if(!route||ideaPath&&route===supportRoute("https://chatgpt.com"+ideaPath))return null;return route;}
export function supportProbeAccepted(probe){return !!probe&&["sent","generating","reply","ambiguous-reply"].includes(probe.code)&&probe.users>=1;}

/* Local navigation only. No chat text or private route leaves the extension. */
export function projectRoute(raw){
 try{const u=new URL(raw);return u.origin==="https://chatgpt.com"&&!u.username&&!u.password&&/^\/(?:g\/[A-Za-z0-9_-]+\/)?c\/[A-Za-z0-9_-]+\/?$/.test(u.pathname)?u.origin+u.pathname.replace(/\/$/,""):null;}catch{return null;}
}
export function sameConversation(a,b){const x=projectRoute(a),y=projectRoute(b);return !!x&&!!y&&x.split("/").at(-1)===y.split("/").at(-1);}
export function projectDestinations(routes,project,technical){
 const list=Array.isArray(routes)?routes.filter(r=>r?.project===project&&projectRoute(r.url)&&!sameConversation(r.url,technical)):[];
 return {last:list.at(-1)?.url||null,pilot:list.find(r=>r.role==="A00")?.url||null};
}
export function supportConflict(route,ideaPath,routes){
 return !!route&&(sameConversation(route,"https://chatgpt.com"+ideaPath)||(Array.isArray(routes)&&routes.some(r=>sameConversation(r?.url,route))));
}
export function findConversationTab(tabs,windowId,route){
 return tabs.find(t=>t&&!t.incognito&&t.windowId===windowId&&Number.isInteger(t.id)&&sameConversation(t.url,route))||null;
}
/* Standalone injected probe. Only the exact initial user message is checked; no reply is inspected. */
export function inspectSupportOpening(expected,route=null){
 if(route&&location.origin+location.pathname.replace(/\/$/,"")!==route)return null;
 if(location.origin!=="https://chatgpt.com"||!/^\/c\/[A-Za-z0-9_-]+\/?$/.test(location.pathname))return false;
 const norm=s=>String(s??"").normalize("NFC").replace(/[\u200B\uFEFF]/g,"").replace(/\s+/g," ").trim();
 const visible=e=>e&&e.getClientRects().length>0;
 for(const selector of ['[data-message-author-role="user"]','[data-turn="user"]','[data-author-role="user"]','[class~="group/user-message"]']){
  const nodes=[...document.querySelectorAll(selector)].filter(visible);
  if(!nodes.length)continue;
  const first=nodes.find(e=>!nodes.some(other=>other!==e&&e.contains(other)));
  return !!first&&[first.innerText,first.textContent].some(t=>norm(t)===norm(expected));
 }
 return false;
}

/* Short local suggestion, not a provider title or a generated summary. */
export function cleanDialogueTitle(value){return typeof value==="string"?value.replace(/\s+/gu," ").trim().slice(0,80).trim():"";}
export function suggestDialogueTitle(idea){
 let s=String(idea??"").replace(/\s+/gu," ").trim();
 s=s.replace(/^(?:j[’']aimerais|je voudrais|je souhaite|je veux|mon idée est de|notre idée est de|nous souhaitons|nous voulons)\s+/iu,"");
 s=s.replace(/^(?:créer|organiser|lancer|développer|mettre en place|faire|monter|construire)\s+/iu,"").replace(/^(?:un|une|des|le|la|les)\s+/iu,"");
 s=s.split(/[.!?;\n]/u)[0].split(/\s+(?:dans|pour|avec|au sein de)\s+/iu)[0].trim();
 s=s.split(/\s+/u).slice(0,7).join(" ");
 s=cleanDialogueTitle(s);
 return s?s.charAt(0).toLocaleUpperCase("fr")+s.slice(1):"";
}

export function inspectIdeaOpening(expected,includeInitial=false,route=null){
 if(route&&location.origin+location.pathname.replace(/\/$/,"")!==route)return null;
 if(location.origin!=="https://chatgpt.com"||!/^\/c\/[A-Za-z0-9_-]+\/?$/.test(location.pathname))return null;
 const norm=s=>String(s??"").normalize("NFC").replace(/[\u200B\uFEFF]/g,"").replace(/\s+/g," ").trim();
 const marker="MON IDÉE (texte utilisateur) :";
 const heading="INITIALISATION — BAW Journal Bridge / Q-000 ";
 const identityPattern=/^INITIALISATION — BAW Journal Bridge \/ Q-000 Repère BJB-([a-f0-9]{12}) · rôle projet · Nom local : (.{1,80}?) Fin du repère BJB\./u;
 const reference=norm(expected), expectedIdentity=reference.match(identityPattern);
 for(const selector of ['[data-message-author-role="user"]','[data-turn="user"]','[data-author-role="user"]','[class~="group/user-message"]']){
  const nodes=[...document.querySelectorAll(selector)].filter(e=>e.getClientRects().length>0);
  if(!nodes.length)continue;
  const first=nodes.find(e=>!nodes.some(other=>other!==e&&e.contains(other)));
  if(!first)return null;
  // Prefer the message body when the turn also contains buttons or speaker labels.
  const body=first.querySelector?.(".whitespace-pre-wrap");
  for(const raw of [body?.innerText,body?.textContent,first.innerText,first.textContent]){
   const text=norm(raw);
   if(!text.startsWith(heading)||!text.includes(marker))continue;
   const identity=text.match(identityPattern);
   if(reference&&text!==reference&&!(expectedIdentity&&identity?.[1]===expectedIdentity[1]))continue;
   const original=String(raw),rawAt=original.indexOf(marker);
   return {matched:true,title:identity?.[2]||"",id:identity?.[1]||null,...(includeInitial?{initial:(rawAt>=0?original.slice(rawAt+marker.length):text.slice(text.indexOf(marker)+marker.length)).trim().slice(0,4000)}:{})};
  }
  return null;
 }
 return null;
}
