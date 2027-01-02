import {issuedFor,parseSignal} from "./protocol.mjs";
import {conversationUrl,sameConversation,uniqueConversationRoute} from "./conversation-route.mjs";
import {projects,addProject,journalUrl} from "./core.mjs";
// Background-only navigation. Never trust a URL or role supplied by the page.
export async function navigateBadge(api,msg,sender){
 const result=code=>({code});
 try{
 if(sender?.id!==api.runtime.id||!sender.tab?.id||sender.tab.incognito||sender.frameId!==0)return result("DENIED");
 if(!["agent","journal"].includes(msg?.action)||typeof msg.marker!=="string"||msg.marker.length>250)return result("DENIED");
 const p=parseSignal(msg.marker),url=conversationUrl(sender.url);
 if(!p||!url||url!==msg.url||conversationUrl(sender.tab.url)!==url)return result("DENIED");
 const live=await api.tabs.get(sender.tab.id);if(live.incognito||conversationUrl(live.url)!==url)return result("DENIED");
 const saved=await api.storage.local.get(["routes","bjbState","profiles"]),all=Array.isArray(saved.routes)?saved.routes:[];
 const route=uniqueConversationRoute(all,url);if(!route)return result("DENIED");
 if(!issuedFor(saved.bjbState,route).includes(msg.marker))return result("DENIED");
 let target;
 if(msg.action==="journal"){
  // Reload the current local profile; never use a stale custom profile or arbitrary page URL.
  if(route.project!=="demo"){
   if(!Object.hasOwn(saved.profiles||{},route.project))return result("NO_PROJECT");
   if(Object.hasOwn(projects,route.project))delete projects[route.project];
   addProject(route.project,saved.profiles[route.project]);
  }
  target=journalUrl(route.project);
 }else{
  if(p.type!=="TX"||p.destination==="GIT")return result("DENIED");
  const targets=all.filter(r=>r.project===route.project&&r.role===p.destination);
  if(targets.length!==1)return result("NO_AGENT");
  target=conversationUrl(targets[0].url);if(!target||target!==targets[0].url)return result("DENIED");
 }
 // Only look up accessible matching tabs. No new permissions.
 let hit;try{const tabs=await api.tabs.query({url:msg.action==="agent"?"https://chatgpt.com/*":"https://github.com/*"});hit=tabs.find(t=>!t.incognito&&t.url&&(msg.action==="agent"?sameConversation(t.url,target):t.url===target));}catch{}
 const current=await api.tabs.get(sender.tab.id);if(current.incognito||conversationUrl(current.url)!==url)return result("DENIED");
 if(hit){let check;try{check=await api.tabs.get(hit.id);}catch{}if(check&&!check.incognito&&(msg.action==="agent"?sameConversation(check.url,target):check.url===target)){await api.tabs.update(hit.id,{active:true});await api.windows.update(check.windowId,{focused:true});return result("FOCUSED");}}
 await api.tabs.create({url:target});return result("OPENED");
 }catch{return result("ERROR");}
}
