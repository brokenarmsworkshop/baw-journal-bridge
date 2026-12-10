import {sameConversation} from "./conversation-route.mjs";
import {conversationUrl,identifyRoute} from "./routing.mjs";
// Invoke synchronously from a click handler. Firefox requires request() before any await.
export async function enableBjb({api,tab,route,log=()=>{}}){
 let stage="PERMISSION",committed=false;
 const fail=(code,message)=>Object.assign(new Error(message),{code});
 const same=(r)=>r&&r.url===route?.url&&r.project===route?.project&&r.role===route?.role&&r.conversationId===route?.conversationId;
 try{
 if(!tab?.id||tab.incognito||!route||!sameConversation(tab.url,route.url))throw fail("CONTEXT","Associe le chat actif avant d’activer BJB/1.");
 log("BJB_ENABLE_PERMISSION_START");
 // Must execute while the browser still recognises the user gesture.
 const granted=await api.permissions.request({origins:["https://chatgpt.com/*"]});
 if(!granted)throw fail("PERMISSION_DENIED","Permission Firefox refusée.");
 log("BJB_ENABLE_PERMISSION_OK");stage="CONTEXT";
 const live=(await api.tabs.query({active:true,currentWindow:true}))[0];
 if(live?.id!==tab.id||live.incognito||conversationUrl(live.url)!==conversationUrl(tab.url))throw fail("CONTEXT_CHANGED","Conversation modifiée.");
 stage="STORAGE";const saved=await api.storage.local.get("routes"),all=Array.isArray(saved.routes)?saved.routes:[];
 const current=identifyRoute(all,live.url);if(!same(current))throw fail("CONTEXT_CHANGED","Association modifiée.");
 await api.storage.local.set({routes:all.map(r=>r===current?{...r,bjbAuto:true}:r)});committed=true;log("BJB_ENABLE_STORAGE_OK");
 stage="INJECTION";await api.scripting.executeScript({target:{tabId:tab.id},files:["auto-bjb.js"]});log("BJB_ENABLE_INJECT_OK");
 return true;
 }catch(e){
 const code=e?.code&&["CONTEXT","CONTEXT_CHANGED","PERMISSION_DENIED"].includes(e.code)?e.code:stage;
 log("BJB_ENABLE_"+code+"_FAILED");
 if(committed){try{const saved=await api.storage.local.get("routes"),all=Array.isArray(saved.routes)?saved.routes:[];const r=identifyRoute(all,route.url);if(same(r)&&r.bjbAuto===true)await api.storage.local.set({routes:all.map(x=>x===r?{...x,bjbAuto:false}:x)});}catch{log("BJB_ENABLE_ROLLBACK_FAILED");}}
 const messages={PERMISSION:"Activation de la permission Firefox impossible. Clique directement sur Automatiser BJB/1.",PERMISSION_DENIED:"Permission Firefox refusée.",CONTEXT:"Associe le chat actif avant d’activer BJB/1.",CONTEXT_CHANGED:"Conversation ou association modifiée.",STORAGE:"Impossible d’enregistrer l’autorisation BJB/1.",INJECTION:"Injection BJB/1 impossible."};
 throw fail(code,messages[code]||"Activation BJB/1 impossible.");
 }
}
