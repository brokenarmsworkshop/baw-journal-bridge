import {getProject} from "./core.mjs";
import {conversationUrl,sameConversation,uniqueConversationRoute} from "./conversation-route.mjs";
export {conversationUrl};
export function normalizeRole(raw){const r=String(raw).trim().toUpperCase();if(!/^(A[0-9]{2}|[0-9]{2}|PILOTE)$/.test(r))throw new Error("Agent invalide");return r;}
export function registerRoute(routes,project,role,url){
  getProject(project);role=normalizeRole(role);url=conversationUrl(url);if(!url)throw new Error("Ouvre une conversation ChatGPT existante.");
  const existing=routes.find(x=>x.project===project&&x.role===role&&sameConversation(x.url,url));
  if(existing)return routes;
  return [...routes.filter(x=>!(x.project===project&&x.role===role)&&!sameConversation(x.url,url)),{project,role,url}];
}
export function findRoute(routes,project,role){return routes.find(x=>x.project===project&&x.role===normalizeRole(role))||null;}
export const identifyRoute=uniqueConversationRoute;
/* Also usable as a standalone injected function; never returns message text. */
export function detectHandoffs(text){
  const found=[];const re=/^\s*(?:[-*#>]+\s*)?(?:\*\*)?(?:transmission\s+(?:à|a|vers|pour)|handoff\s+to)\s+(?:l['’]agent\s+|agent\s+)?(?:\*\*)?(A\d{2}|\d{2}|PILOTE)\b/gimu;
  for(const x of String(text).slice(-20000).matchAll(re)){const r=x[1].toUpperCase();if(!found.includes(r))found.push(r);if(found.length>=10)break;}
  return found;
}

// An intentional unlink is separate from association. Never silently replace a route.
export function registerRouteSafely(routes,project,role,url){
 role=normalizeRole(role);url=conversationUrl(url);if(!url)throw new Error("Conversation invalide");
 const owners=routes.filter(x=>sameConversation(x.url,url)),target=findRoute(routes,project,role);
 if(owners.length>1||owners.some(x=>x.project!==project||x.role!==role)||target&&!sameConversation(target.url,url))
  throw new Error("Association existante : aucun remplacement automatique.");
 return registerRoute(routes,project,role,url);
}
