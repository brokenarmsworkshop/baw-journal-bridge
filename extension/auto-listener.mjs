import {conversationUrl,uniqueConversationRoute} from "./conversation-route.mjs";
// Isolated world; never reads a page before checking exact URL, route and permission.
export function startAutoListener(){const key="__bawAutoListenerV04";if(globalThis[key]?.running?.())return;globalThis[key]?.dispose?.();
 const url=conversationUrl(location.origin+location.pathname);
 if(!url)return;
 let stopped=false,observer,timer,interval,route,last="",busy=false,generation=0,state={status:"waiting",roles:[],code:"STARTING"};
 const here=()=>location.origin+location.pathname.replace(/\/$/,"");
 const stop=(code="STOPPED")=>{if(stopped)return;stopped=true;generation++;state={status:"stopped",roles:[],code};clearTimeout(timer);clearInterval(interval);observer?.disconnect();browser.storage.onChanged.removeListener(changed);if(code==="STOPPED"){browser.runtime.onMessage.removeListener(query);delete globalThis[key];}};
 const changed=(changes,area)=>{if(area==="local"&&changes.routes){const next=uniqueConversationRoute(changes.routes.newValue,url);if(next?.listener!==true||!route||next.project!==route.project||next.role!==route.role)stop();}};
 const query=(msg)=>{if(msg?.type==="BAW_STATUS")return Promise.resolve(here()===url?state:{status:"stopped",roles:[],code:"ROUTE_CHANGED"});};
 globalThis[key]={running:()=>!stopped,dispose:()=>{stop();browser.runtime.onMessage.removeListener(query);delete globalThis[key];}};browser.storage.onChanged.addListener(changed);browser.runtime.onMessage.addListener(query);
 async function scan(){if(stopped||busy)return;if(here()!==url){stop();return;}busy=true;const g=generation;
 try{const allowed=await browser.runtime.sendMessage({type:"BAW_CHECK",url,project:route.project,role:route.role});
 if(stopped||g!==generation||here()!==url){stop();return;}if(!allowed){stop("CHECK_DENIED");return;}
 let nodes=Array.from(document.querySelectorAll('[data-message-author-role="assistant"],[data-turn="assistant"],[data-author-role="assistant"]')),compat=false,detail="";
 // Observed thread layout, with explicit user-group exclusion.
 if(!nodes.length){
 const roots=Array.from(document.querySelectorAll(".thread-scroll-container"));
 const visible=roots.filter(r=>!r.getClientRects||r.getClientRects().length>0);
 const userSelector='[class~="group/user-message"]';
 const layouts=visible.map(root=>({root,users:Array.from(root.querySelectorAll(userSelector)),prose:Array.from(root.querySelectorAll('div[class*="prose" i]'))}));
 const qualified=layouts.filter(x=>x.users.length&&x.prose.length);
 // Nested matching roots represent a single thread; prefer the innermost qualified root.
 const innermost=qualified.filter(x=>!qualified.some(y=>y!==x&&x.root.contains?.(y.root)));
 let safe=0,after=0;
 if(innermost.length===1){const {users,prose}=innermost[0],latestUser=users[users.length-1];
 const candidates=prose.filter(el=>/(^|[^a-z])prose([^a-z]|$)/i.test(el.getAttribute("class")||"")&&!el.closest(userSelector)&&!el.querySelector(userSelector)&&!latestUser.contains(el));
 safe=candidates.length;
 const later=candidates.filter(el=>Boolean(latestUser.compareDocumentPosition(el)&4));
 after=later.length;nodes=later.filter(el=>!later.some(other=>other!==el&&other.contains(el)));compat=nodes.length>0;
 }
 const n=x=>Math.min(x,99999);
 detail="THREAD_R"+n(roots.length)+"_V"+n(visible.length)+"_U"+n(layouts.reduce((a,x)=>a+x.users.length,0))+"_P"+n(layouts.reduce((a,x)=>a+x.prose.length,0))+"_Q"+n(innermost.length)+"_S"+n(safe)+"_A"+n(after);
 }
const roles=[];if(nodes.length){const text=(nodes[nodes.length-1].innerText||nodes[nodes.length-1].textContent||"").slice(-20000);
 const re=/^\s*(?:[-*#>]+\s*)?(?:\*\*)?(?:transmission\s+(?:à|a|vers|pour)|handoff\s+to)\s+(?:l['’]agent\s+|agent\s+)?(?:\*\*)?(A\d{2}|\d{2}|PILOTE)\b/gimu;
 for(const x of text.matchAll(re)){const r=x[1].toUpperCase();if(!roles.includes(r))roles.push(r);if(roles.length>=10)break;}}
 state={status:nodes.length?"active":"unavailable",roles,code:nodes.length?(compat?"DOM_OK_THREAD_PROSE":"DOM_OK"):(detail||"DOM_NO_ASSISTANT")};const sig=state.code+":"+roles.join(",");
 if(sig!==last){await browser.runtime.sendMessage({type:"BAW_STATE",url,project:route.project,role:route.role,...state});last=sig;}
 }catch{stop("SCAN_ERROR");}finally{busy=false;}}
 const schedule=()=>{clearTimeout(timer);timer=setTimeout(scan,700);};
 (async()=>{try{const {routes}=await browser.storage.local.get("routes");route=uniqueConversationRoute(routes,url);
 if(stopped||route?.listener!==true||here()!==url){stop();return;}await scan();if(stopped)return;
 observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true});
 interval=setInterval(scan,3000);
 }catch{stop("INIT_ERROR");}})();
}
