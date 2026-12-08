// Isolated world; never reads a page before checking exact URL, route and permission.
(()=>{const key="__bawAutoListenerV04";if(globalThis[key])return;
 const url=location.origin+location.pathname.replace(/\/$/,"");
 let stopped=false,observer,timer,interval,route,last="",busy=false,generation=0,state={status:"waiting",roles:[]};
 const here=()=>location.origin+location.pathname.replace(/\/$/,"");
 const stop=()=>{if(stopped)return;stopped=true;generation++;clearTimeout(timer);clearInterval(interval);observer?.disconnect();browser.storage.onChanged.removeListener(changed);browser.runtime.onMessage.removeListener(query);delete globalThis[key];};
 const changed=(changes,area)=>{if(area==="local"&&changes.routes){const next=changes.routes.newValue?.find(r=>r.url===url&&r.listener===true);if(!next||!route||next.project!==route.project||next.role!==route.role)stop();}};
 const query=(msg)=>{if(msg?.type==="BAW_STATUS")return Promise.resolve(here()===url&&!stopped?state:{status:"stopped",roles:[]});};
 globalThis[key]={stop};browser.storage.onChanged.addListener(changed);browser.runtime.onMessage.addListener(query);
 async function scan(){if(stopped||busy)return;if(here()!==url){stop();return;}busy=true;const g=generation;
 try{const allowed=await browser.runtime.sendMessage({type:"BAW_CHECK",url,project:route.project,role:route.role});
 if(!allowed||stopped||g!==generation||here()!==url){stop();return;}
 const nodes=document.querySelectorAll('[data-message-author-role="assistant"]');
 const roles=[];if(nodes.length){const text=(nodes[nodes.length-1].innerText||"").slice(-20000);
 const re=/^\s*(?:[-*#>]+\s*)?(?:\*\*)?(?:transmission\s+(?:à|a|vers|pour)|handoff\s+to)\s+(?:l['’]agent\s+|agent\s+)?(?:\*\*)?(A\d{2}|\d{2}|PILOTE)\b/gimu;
 for(const x of text.matchAll(re)){const r=x[1].toUpperCase();if(!roles.includes(r))roles.push(r);if(roles.length>=10)break;}}
 state={status:nodes.length?"active":"unavailable",roles};const sig=state.status+":"+roles.join(",");
 if(sig!==last){await browser.runtime.sendMessage({type:"BAW_STATE",url,project:route.project,role:route.role,...state});last=sig;}
 }catch{stop();}finally{busy=false;}}
 const schedule=()=>{clearTimeout(timer);timer=setTimeout(scan,700);};
 (async()=>{try{const {routes}=await browser.storage.local.get("routes");route=Array.isArray(routes)?routes.find(r=>r.url===url&&r.listener===true):null;
 if(stopped||!route||here()!==url){stop();return;}await scan();if(stopped)return;
 observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true});
 interval=setInterval(scan,3000);
 }catch{stop();}})();
})();
