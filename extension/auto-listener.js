// Isolated world; never reads a page before checking exact URL, route and permission.
(()=>{const key="__bawAutoListenerV04";if(globalThis[key]?.running?.())return;globalThis[key]?.dispose?.();
 const url=location.origin+location.pathname.replace(/\/$/,"");
 let stopped=false,observer,timer,interval,route,last="",busy=false,generation=0,state={status:"waiting",roles:[],code:"STARTING"};
 const here=()=>location.origin+location.pathname.replace(/\/$/,"");
 const stop=(code="STOPPED")=>{if(stopped)return;stopped=true;generation++;state={status:"stopped",roles:[],code};clearTimeout(timer);clearInterval(interval);observer?.disconnect();browser.storage.onChanged.removeListener(changed);if(code==="STOPPED"){browser.runtime.onMessage.removeListener(query);delete globalThis[key];}};
 const changed=(changes,area)=>{if(area==="local"&&changes.routes){const next=changes.routes.newValue?.find(r=>r.url===url&&r.listener===true);if(!next||!route||next.project!==route.project||next.role!==route.role)stop();}};
 const query=(msg)=>{if(msg?.type==="BAW_STATUS")return Promise.resolve(here()===url?state:{status:"stopped",roles:[],code:"ROUTE_CHANGED"});};
 globalThis[key]={running:()=>!stopped,dispose:()=>{stop();browser.runtime.onMessage.removeListener(query);delete globalThis[key];}};browser.storage.onChanged.addListener(changed);browser.runtime.onMessage.addListener(query);
 async function scan(){if(stopped||busy)return;if(here()!==url){stop();return;}busy=true;const g=generation;
 try{const allowed=await browser.runtime.sendMessage({type:"BAW_CHECK",url,project:route.project,role:route.role});
 if(stopped||g!==generation||here()!==url){stop();return;}if(!allowed){stop("CHECK_DENIED");return;}
 let nodes=Array.from(document.querySelectorAll('[data-message-author-role="assistant"],[data-turn="assistant"],[data-author-role="assistant"]')),compat=false;
 // Observed ChatGPT layout: thread root + positively identified user groups.
 // Never infer role by alternating messages or scan the entire thread.
 if(!nodes.length){
 const roots=document.querySelectorAll(".thread-scroll-container");
 if(roots.length===1){const root=roots[0],userSelector='[class~="group/user-message"]';
 const users=Array.from(root.querySelectorAll(userSelector));
 if(users.length){const latestUser=users[users.length-1];
 const candidates=Array.from(root.querySelectorAll('div[class*="prose"]')).filter(el=>
 /(^|[^a-z])prose([^a-z]|$)/i.test(el.getAttribute("class")||"")&&
 !el.closest(userSelector)&&!el.querySelector(userSelector)&&
 Boolean(latestUser.compareDocumentPosition(el)&4)&&!latestUser.contains(el));
 nodes=candidates.filter(el=>!candidates.some(other=>other!==el&&other.contains(el)));
 compat=nodes.length>0;
 }}}

 const roles=[];if(nodes.length){const text=(nodes[nodes.length-1].innerText||nodes[nodes.length-1].textContent||"").slice(-20000);
 const re=/^\s*(?:[-*#>]+\s*)?(?:\*\*)?(?:transmission\s+(?:à|a|vers|pour)|handoff\s+to)\s+(?:l['’]agent\s+|agent\s+)?(?:\*\*)?(A\d{2}|\d{2}|PILOTE)\b/gimu;
 for(const x of text.matchAll(re)){const r=x[1].toUpperCase();if(!roles.includes(r))roles.push(r);if(roles.length>=10)break;}}
 state={status:nodes.length?"active":"unavailable",roles,code:nodes.length?(compat?"DOM_OK_THREAD_PROSE":"DOM_OK"):"DOM_NO_ASSISTANT"};const sig=state.code+":"+roles.join(",");
 if(sig!==last){await browser.runtime.sendMessage({type:"BAW_STATE",url,project:route.project,role:route.role,...state});last=sig;}
 }catch{stop("SCAN_ERROR");}finally{busy=false;}}
 const schedule=()=>{clearTimeout(timer);timer=setTimeout(scan,700);};
 (async()=>{try{const {routes}=await browser.storage.local.get("routes");route=Array.isArray(routes)?routes.find(r=>r.url===url&&r.listener===true):null;
 if(stopped||!route||here()!==url){stop();return;}await scan();if(stopped)return;
 observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true});
 interval=setInterval(scan,3000);
 }catch{stop("INIT_ERROR");}})();
})();
