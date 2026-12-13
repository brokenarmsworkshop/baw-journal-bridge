import {conversationUrl,uniqueConversationRoute} from "./conversation-route.mjs";
// Scoped automatic BJB/1 controller. The classic injection bundle is generated from this and shared modules.
export function startBjbAuto(){
 const key="__bjbAutoV1",here=()=>location.origin+location.pathname.replace(/\/$/,""),url=conversationUrl(here());
 if(!url)return;
 if(globalThis[key]?.running?.())return;
 globalThis[key]?.dispose?.();
 let stopped=false,busy=false,observer,timer,interval,route=null,generation=0,state={code:"BJB_AUTO_STARTING",count:0,compact:0,events:[]};
 const update=(code,count=0,compact=0,events=[])=>{state={code,count,compact,events};};
 const stop=(code="BJB_AUTO_OFF")=>{if(stopped)return;stopped=true;generation++;clearTimeout(timer);clearInterval(interval);observer?.disconnect();globalThis.__bjbCompactV1?.restore();browser.storage.onChanged.removeListener(changed);update(code);};
 const query=msg=>{if(msg?.type==="BAW_BJB_STATUS")return Promise.resolve(here()===url?state:{code:"BJB_AUTO_OFF",count:0,compact:0,events:[]});};
 const changed=(changes,area)=>{if(area!=="local")return;if(changes.routes){const next=uniqueConversationRoute(changes.routes.newValue,url);if(next?.bjbAuto!==true||!route||next.project!==route.project||next.role!==route.role){stop();return;}}if(changes.routes||changes.bjbState){generation++;schedule();}};
 globalThis[key]={running:()=>!stopped,dispose:()=>{stop();browser.runtime.onMessage.removeListener(query);delete globalThis[key];}};
 browser.runtime.onMessage.addListener(query);browser.storage.onChanged.addListener(changed);
 const schedule=()=>{clearTimeout(timer);timer=setTimeout(scan,800);};
 async function scan(){
 if(stopped||busy)return;if(here()!==url){stop();return;}busy=true;const g=generation;
 try{
 const saved=await browser.storage.local.get(["routes","bjbState"]);
 const current=uniqueConversationRoute(saved.routes,url);
 if(stopped||g!==generation||here()!==url)return;
 if(current?.bjbAuto!==true||current.project!==route?.project||current.role!==route?.role){stop();return;}
 const allowed=await browser.runtime.sendMessage({type:"BAW_BJB_CHECK",url,project:current.project,role:current.role,conversationId:current.conversationId||null});
 if(stopped||g!==generation||here()!==url)return;
 if(!allowed){stop("BJB_AUTO_DENIED");return;}
 const markers=issuedFor(saved.bjbState,current);
 if(!markers.length){globalThis.__bjbCompactV1?.restore();update("BJB_AUTO_READY");return;}
 const result=scanIssuedSignals(url,markers);
 if(result.status!=="ok"){globalThis.__bjbCompactV1?.restore();update("BJB_AUTO_DOM_UNAVAILABLE");return;}
 const matches=[...new Set(result.matches)].filter(x=>markers.includes(x));
 const prior=globalThis.__bjbCompactV1?.matches?.()||[];
 let compact=prior.length;
 // Keep existing expanded badges intact unless a new event needs presentation.
 if(matches.some(x=>!prior.includes(x))||prior.some(x=>!matches.includes(x))){
 const out=setSignalBadges(url,markers,"compact");compact=out.status==="ok"?(globalThis.__bjbCompactV1?.matches?.()||[]).length:0;
 }
 const events=matches.map(parseSignal).filter(Boolean).map(p=>({type:p.type,destination:p.destination}));
 update("BJB_AUTO_READY",matches.length,compact,events);
 }catch{stop("BJB_AUTO_ERROR");}finally{busy=false;}
 }
 (async()=>{try{const saved=await browser.storage.local.get("routes");route=uniqueConversationRoute(saved.routes,url);if(stopped||route?.bjbAuto!==true||here()!==url){stop();return;}await scan();if(stopped)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true});interval=setInterval(scan,3000);}catch{stop("BJB_AUTO_ERROR");}})();
}
