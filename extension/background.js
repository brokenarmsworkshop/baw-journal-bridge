// Only exact opted-in routes are injected. No external traffic.
const origin="https://chatgpt.com/*";
function urlOf(raw){try{const u=new URL(raw);return u.origin==="https://chatgpt.com"&&!u.username&&!u.password&&/^\/(?:g\/[A-Za-z0-9_-]+\/)?c\/[A-Za-z0-9_-]+\/?$/.test(u.pathname)?u.origin+u.pathname.replace(/\/$/,""):null;}catch{return null;}}
async function approved(raw,flag="listener"){const url=urlOf(raw);if(!url||!await browser.permissions.contains({origins:[origin]}))return null;
 const {routes}=await browser.storage.local.get("routes");return Array.isArray(routes)?routes.find(r=>r.url===url&&r[flag]===true)||null:null;}
async function badge(tabId,status,roles=[]){await browser.action.setBadgeBackgroundColor({tabId,color:status==="active"?"#17683f":status==="unavailable"?"#a15b00":"#656565"});await browser.action.setBadgeText({tabId,text:status==="active"?(roles.length?String(roles.length):"✓"):status==="unavailable"?"!":""});}
async function reconcile(tab){if(!tab?.id||tab.incognito)return;const route=await approved(tab.url),bjb=await approved(tab.url,"bjbAuto");if(!route)await badge(tab.id,"stopped");
 if(route)try{await browser.scripting.executeScript({target:{tabId:tab.id},files:["auto-listener.js"]});}catch{await badge(tab.id,"unavailable");}
 if(bjb)try{await browser.scripting.executeScript({target:{tabId:tab.id},files:["auto-bjb.js"]});}catch{/* sidebar reports unavailable */}}
async function all(){if(!await browser.permissions.contains({origins:[origin]}))return;const tabs=await browser.tabs.query({url:origin});await Promise.allSettled(tabs.map(reconcile));}
const safe=p=>p.catch(()=>{});
browser.runtime.onStartup.addListener(()=>safe(all()));
browser.runtime.onInstalled.addListener(()=>safe(all()));
browser.tabs.onUpdated.addListener((id,change,tab)=>{if(change.status==="loading"||change.url)safe(badge(id,"stopped"));if(change.status==="complete"||change.url)safe(reconcile(tab));});
browser.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&changes.routes)safe(all());});
browser.permissions.onRemoved.addListener(()=>safe((async()=>{if(await browser.permissions.contains({origins:[origin]}))return;
 const {routes}=await browser.storage.local.get("routes");if(Array.isArray(routes))await browser.storage.local.set({routes:routes.map(r=>({...r,listener:false,bjbAuto:false}))});
 await Promise.allSettled((await browser.tabs.query({})).map(t=>badge(t.id,"stopped")));})()));
browser.runtime.onMessage.addListener((msg,sender)=>{
 if(!["BAW_CHECK","BAW_STATE","BAW_BJB_CHECK"].includes(msg?.type))return false;
 return (async()=>{
 if(!sender.tab||sender.tab.incognito||sender.frameId!==0)return;
 const url=urlOf(sender.url);const tabUrl=urlOf(sender.tab.url);if(!url||url!==msg?.url||(tabUrl&&tabUrl!==url))return false;
 if(msg.type==="BAW_BJB_CHECK"){const r=await approved(url,"bjbAuto");return Boolean(r&&r.role===msg.role&&r.project===msg.project&&(r.conversationId||null)===msg.conversationId);}
 const route=await approved(url);
 if(msg.type==="BAW_CHECK")return Boolean(route&&route.role===msg.role&&route.project===msg.project);
 if(msg.type!=="BAW_STATE")return;
 if(!route||route.role!==msg.role||route.project!==msg.project)return;
 if(!["active","unavailable"].includes(msg.status)||!Array.isArray(msg.roles)||msg.roles.length>10||msg.roles.some(r=>typeof r!=="string"||!/^(A\d{2}|\d{2}|PILOTE)$/.test(r)))return;
 await badge(sender.tab.id,msg.status,[...new Set(msg.roles)]).catch(()=>{});
 })();
});

// User gesture required for Firefox native sidebar.
browser.action.onClicked.addListener(()=>browser.sidebarAction.toggle().catch(()=>{}));
