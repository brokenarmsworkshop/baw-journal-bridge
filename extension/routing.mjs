import {getProject} from "./core.mjs";
export function conversationUrl(raw) {
  try {const u=new URL(raw);if(u.origin!=="https://chatgpt.com"||u.username||u.password)return null;
    const match=u.pathname.match(/^\/(?:g\/[A-Za-z0-9_-]+\/)?c\/[A-Za-z0-9_-]+\/?$/);
    return match?u.origin+u.pathname.replace(/\/$/,""):null;
  }catch{return null;}
}
export function normalizeRole(raw){const r=String(raw).trim().toUpperCase();if(!/^(A[0-9]{2}|[0-9]{2}|PILOTE)$/.test(r))throw new Error("Agent invalide");return r;}
export function registerRoute(routes,project,role,url){
  getProject(project);role=normalizeRole(role);url=conversationUrl(url);if(!url)throw new Error("Ouvre une conversation ChatGPT existante.");
  const existing=routes.find(x=>x.project===project&&x.role===role&&x.url===url);if(existing)return routes;
  return [...routes.filter(x=>!(x.project===project&&x.role===role)&&x.url!==url),{project,role,url}];
}
export function findRoute(routes,project,role){return routes.find(x=>x.project===project&&x.role===normalizeRole(role))||null;}
export function identifyRoute(routes,url){const normalized=conversationUrl(url);return normalized?routes.find(x=>x.url===normalized)||null:null;}
/* Also usable as a standalone injected function; never returns message text. */
export function detectHandoffs(text){
  const found=[];const re=/^\s*(?:[-*#>]+\s*)?(?:\*\*)?(?:transmission\s+(?:à|a|vers|pour)|handoff\s+to)\s+(?:l['’]agent\s+|agent\s+)?(?:\*\*)?(A\d{2}|\d{2}|PILOTE)\b/gimu;
  for(const x of String(text).slice(-20000).matchAll(re)){const r=x[1].toUpperCase();if(!found.includes(r))found.push(r);if(found.length>=10)break;}
  return found;
}

// An intentional unlink is separate from association. Never silently replace a route.
export function registerRouteSafely(routes,project,role,url){
 role=normalizeRole(role);url=conversationUrl(url);if(!url)throw new Error("Conversation invalide");
 const prior=identifyRoute(routes,url),target=findRoute(routes,project,role);
 if((prior&&(prior.project!==project||prior.role!==role))||(target&&target.url!==url))throw new Error("Association existante : aucun remplacement automatique.");
 return registerRoute(routes,project,role,url);
}
