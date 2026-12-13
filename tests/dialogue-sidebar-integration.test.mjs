import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
// Execute the actual sidebar and data modules with a deterministic fake browser.
// Layout, Firefox user-gesture behavior, provider DOM and real storage are not simulated faithfully.
const read=p=>readFileSync(p,"utf8");
const strip=s=>s.replace(/^import .*;\s*$/gm,"").replace(/^export /gm,"");
function load(p,deps={}){const raw=read(p),names=[...raw.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class)\s+(\w+)/gm)].map(x=>x[1]);return new Function(...Object.keys(deps),strip(raw)+"\nreturn {"+names.join(",")+"};")(...Object.values(deps));}
const routes=load("extension/conversation-route.mjs");
const access=load("extension/tool-access.mjs",{URL,...routes}),registry=load("extension/dialogue-registry.mjs",routes),state=load("extension/quest-state.mjs"),core=load("extension/quest-core.mjs",{...access,...state,...routes,URL});
const ids=[...read("extension/quest.html").matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
const noop=()=>{};
class El{
 constructor(tag="div"){this.tagName=tag.toUpperCase();this.value="";this.checked=false;this.disabled=false;this.hidden=true;this.open=false;this.textContent="";this.children=[];this.handlers={};this.style={};this.dataset={};this.classList={add:noop,remove:noop,toggle:()=>false,contains:()=>false};}
 addEventListener(e,fn){(this.handlers[e]??=[]).push(fn)}
 async emit(e){if(e==="click"&&this.disabled)return;for(const f of this.handlers[e]||[])await f({target:this,preventDefault:noop});}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){this.children=els}
 querySelector(){return this.summary??=new El("summary")}
 setAttribute(){} scrollIntoView(){} focus(){} contains(){return false}
}
const clone=v=>JSON.parse(JSON.stringify(v));
function fake({local={},session={},tabs=[],privateWindow=false,queryFailure=false,writeFailure=false,windowId=1,shared=null,chatResult={code:"sent",layout:"roles",users:1,replies:0}}={}){
 const nodes=Object.fromEntries(ids.map(id=>[id,new El()]));const doc={getElementById:id=>nodes[id]||null,createElement:t=>new El(t),documentElement:new El(),body:new El(),addEventListener:noop,hidden:false};
 const win={addEventListener:noop,matchMedia:()=>({matches:false})};
 let currentTabs=clone(tabs),created=[],updated=[],scripts=[],listeners=shared?.listeners||[],localData=shared?.localData||clone(local),sessionData=shared?.sessionData||clone(session),failWrite=writeFailure,failQuery=queryFailure,allow=true;
 const event=()=>({handlers:[],addListener(fn){this.handlers.push(fn)},removeListener:noop,emit(...args){this.handlers.forEach(fn=>fn(...args))}});
 const storage=(getData,area)=>({async get(keys){const data=getData();if(keys===null||keys===undefined)return clone(data);if(typeof keys==="string")keys=[keys];return Object.fromEntries(keys.filter(k=>Object.hasOwn(data,k)).map(k=>[k,clone(data[k])]));},async set(obj){if(area==="local"&&failWrite)throw Error("storage");const data=getData(),changes={};for(const [k,v] of Object.entries(obj)){changes[k]={oldValue:data[k],newValue:clone(v)};data[k]=clone(v);}for(const fn of listeners)fn(changes,area);},async remove(keys){if(typeof keys==="string")keys=[keys];const data=getData(),changes={};for(const k of keys){if(Object.hasOwn(data,k)){changes[k]={oldValue:data[k]};delete data[k];}}for(const fn of listeners)fn(changes,area);}});
 const browser={storage:{local:storage(()=>localData,"local"),session:storage(()=>sessionData,"session"),onChanged:{addListener:fn=>listeners.push(fn)}},runtime:{id:"lab-journal-bridge",getManifest:()=>({version:"test"}),getPlatformInfo:async()=>({os:"linux"}),getURL:x=>"moz-extension://fake/"+x},windows:{getCurrent:async()=>({id:windowId,incognito:privateWindow}),get:async()=>({id:windowId,incognito:privateWindow}),getAll:async()=>[],update:async()=>{},onCreated:event(),onRemoved:event()},tabs:{async query(filter){if(failQuery)throw Error("tab query");return currentTabs.filter(t=>(!filter.windowId||t.windowId===filter.windowId)&&(!filter.active||t.active)).map(clone);},async get(id){const t=currentTabs.find(t=>t.id===id);if(!t)throw Error("tab missing");return clone(t);},async update(id,patch){updated.push({id,patch});const tab=currentTabs.find(t=>t.id===id);if(!tab)throw Error("tab missing");if(patch.active)currentTabs.forEach(t=>{if(t.windowId===tab.windowId)t.active=false;});Object.assign(tab,patch);return clone(tab);},async create(patch){created.push(clone(patch));const tab={id:100+created.length,windowId:patch.windowId||1,incognito:false,status:"complete",...patch};currentTabs.forEach(t=>t.active=false);currentTabs.push(tab);return clone(tab);},onActivated:event(),onCreated:event(),onRemoved:event(),onUpdated:event(),onAttached:event(),onDetached:event()},permissions:{request:async()=>allow,contains:async()=>allow,onRemoved:event()},scripting:{async executeScript({target,func,args}){scripts.push({id:target.tabId,name:func.name,probe:func.name==="fillComposer"&&args?.[1]===true});const tab=currentTabs.find(t=>t.id===target.tabId);if(func.name==="inspectIdeaOpening")return [{result:tab?.kind==="idea"?{matched:true,title:"Idée test",...(args?.[1]?{initial:"Question initiale test"}:{})}:null}];if(func.name==="inspectChat")return [{result:chatResult}];if(func.name==="inspectSupportOpening")return [{result:tab?.kind==="support"}];return [{result:{code:"filled"}}];}}};
 // Serialize locks with the same name; separate lock names remain independent.
 const locks=shared?.locks||new Map(),nav={locks:{request(n,fn){const prior=locks.get(n)||Promise.resolve();const next=prior.catch(()=>{}).then(fn);locks.set(n,next);return next;}},clipboard:{writeText:async()=>{}}};
 const dependencies={...load("extension/guest-journey.mjs"),...routes,...access,...registry,...state,...core,document:doc,window:win,browser,navigator:nav,URL,setInterval:noop,setTimeout:(fn,ms)=>{if(ms===500)queueMicrotask(fn)},createLivingEngine:()=>new Proxy({},{get:()=>noop}),opportunityNotice:()=>null};
 const source=strip(read("extension/quest.mjs")).replace(/\bboot\(\);\s*$/,"");
 const api=new Function(...Object.keys(dependencies),source+"\nreturn {boot,associateMain,associateSupport,retrieveDialogue,prepareSupport,retrySupport,retrievePendingSupport,observe,forgetStoredMain,unlinkSupport,refreshDialogueNav,saveDraft,recoverInitial,getState:()=>({ready,registryReady,boundPath,storedRegistry,observing,supportSavedRoute,privateWindow}),setIdea:(x)=>{$(\"idea\").value=x;}};")(...Object.values(dependencies));
 return {clipboard:nav.clipboard,shared:{localData,sessionData,listeners,locks},api,nodes,created,updated,scripts,localData,sessionData,browser,failWrite:v=>failWrite=v,failQuery:v=>failQuery=v,allow:v=>allow=v,activate:id=>currentTabs.forEach(t=>t.active=t.id===id),removeTab:id=>{currentTabs=currentTabs.filter(t=>t.id!==id);browser.tabs.onRemoved.emit(id)},changeTab:(id,patch)=>Object.assign(currentTabs.find(t=>t.id===id),patch)};
}
const I="https://chatgpt.com/c/idea-test",S="https://chatgpt.com/c/support-test",J="https://chatgpt.com/c/another-idea";
const tabs=[{id:1,windowId:1,active:true,incognito:false,url:I,kind:"idea",title:"Idée test"},{id:2,windowId:1,active:false,incognito:false,url:S,kind:"support",title:"Assistance technique"}];
const key=registry.REGISTRY_KEY;
const legacy=()=>registry.migrate(null,S,[{role:"idea",route:I,title:"Idée test",stage:"progression"}]);
const rows=e=>e.nodes["dialogue-list"].children;
const row=e=>rows(e).find(x=>x.children[0]?.textContent==="B! — Idée test");
const tech=e=>rows(e).find(x=>x.children[0]?.textContent==="B! — Assistance technique");
const control=(el,label)=>el.children.find(x=>x.tagName==="BUTTON"&&x.textContent===label);
const drain=async()=>{for(let i=0;i<100;i++)await Promise.resolve()};
test("fresh sidebar: direct row association updates both rows; return never injects or creates",async()=>{
 const e=fake({tabs});await e.api.boot();assert.equal(e.api.getState().registryReady,true);
 await control(rows(e)[0],"Connecter ce chat").emit("click");await drain();
 assert.equal(e.localData[key].entries.length,1);assert.ok(control(row(e),"Déconnecter ce chat"));
 e.activate(2);await control(tech(e),"Connecter comme assistance").emit("click");await drain();
 assert.equal(e.localData[key].entries.length,2);assert.ok(control(tech(e),"Déconnecter ce chat"));assert.equal(control(tech(e),"Créer une assistance"),undefined);
 const count=e.scripts.length;await control(row(e),"Ouvrir ce chat").emit("click");await drain();await control(tech(e),"Ouvrir ce chat").emit("click");await drain();
 assert.equal(e.created.length,0);assert.equal(e.scripts.length,count);assert.equal(e.updated.at(-1).id,2);assert.equal(e.api.getState().observing,false);
});
test("migration imports all accessible legacy session ideas and support",async()=>{
 const e=fake({local:{questSupportRoute:S,questPersistentIdea:{idea:"Initial",dialogueTitle:"Idée test"}},session:{"q000DraftWindow:1":{idea:"Initial",dialogueTitle:"Idée test",boundPath:"/c/idea-test",replySeen:true},"q000DraftWindow:9":{idea:"Other",dialogueTitle:"Other",boundPath:"/c/another-idea"}},tabs});await e.api.boot();
 assert.equal(e.localData[key].entries.length,3);assert.equal(registry.lookup(e.localData[key],"idea",I).stage,"progression");assert.equal(registry.lookup(e.localData[key],"idea",I).fiche.initial,"Initial");assert.equal(registry.lookup(e.localData[key],"idea",J).fiche,undefined);assert.ok(control(tech(e),"Ouvrir ce chat"));
});
test("reload with empty Firefox session preserves routes and never restarts observation",async()=>{
 const e=fake({local:{[key]:legacy()},tabs});await e.api.boot();assert.ok(control(row(e),"Ouvrir ce chat"));assert.ok(control(tech(e),"Ouvrir ce chat"));assert.equal(e.api.getState().observing,false);assert.equal(e.scripts.length,0);
});
test("closed associated tab reopens exact URL, no root or injection",async()=>{
 const e=fake({local:{[key]:legacy()},tabs:[]});await e.api.boot();await e.api.retrieveDialogue("support",S);assert.equal(e.created.length,1);assert.equal(e.created[0].url,S);assert.equal(e.scripts.length,0);
});
test("missing association and unavailable tab query never create blank chats",async()=>{
 const e=fake({local:{[key]:legacy()},tabs});await e.api.boot();await e.api.retrieveDialogue("idea",J);assert.equal(e.created.length,0);e.failQuery(true);await e.api.refreshDialogueNav();assert.ok(control(row(e),"Ouvrir ce chat"));await e.api.retrieveDialogue("support",S);assert.equal(e.created.length,0);
});
test("wrong role and denied permission do not create or associate",async()=>{
 const e=fake({tabs});await e.api.boot();await e.api.associateSupport();assert.equal(e.localData[key].entries.length,0);e.activate(2);await e.api.associateMain();assert.equal(e.localData[key].entries.length,0);e.allow(false);await e.api.associateSupport();assert.equal(e.localData[key].entries.length,0);assert.equal(e.created.length,0);
});
test("storage failure leaves registry and UI unassociated",async()=>{
 const e=fake({tabs});await e.api.boot();e.failWrite(true);await e.api.associateMain();assert.equal(e.localData[key].entries.length,0);assert.equal(e.api.getState().boundPath,null);assert.ok(control(rows(e)[0],"Connecter ce chat"));assert.equal(e.created.length,0);
});
test("private window neither displays stored names nor navigates",async()=>{
 const e=fake({local:{[key]:legacy()},tabs,privateWindow:true});await e.api.boot();assert.equal(row(e),undefined);assert.equal(e.api.getState().registryReady,false);await e.api.retrieveDialogue("support",S);await e.api.associateMain();assert.equal(e.created.length,0);assert.equal(e.scripts.length,0);
});
test("creation is explicit; pending recovery does not prefill a sent thread",async()=>{
 const e=fake({tabs:[]});await e.api.boot();await e.api.prepareSupport();assert.equal(e.created.length,1);assert.equal(e.created[0].url,"https://chatgpt.com/");assert.equal(e.scripts.filter(x=>x.name==="fillComposer"&&!x.probe).length,1);assert.ok(control(tech(e),"Retrouver l’onglet en attente"));assert.equal(control(tech(e),"Créer une assistance"),undefined);await e.api.prepareSupport();assert.equal(e.created.length,1);
 e.changeTab(101,{url:S,kind:"support"});await e.api.retrievePendingSupport();await e.api.associateSupport();assert.equal(registry.lookup(e.localData[key],"support").route,S);await e.api.prepareSupport();assert.equal(e.created.length,1);assert.equal(e.scripts.filter(x=>x.name==="fillComposer"&&!x.probe).length,1);
});
test("explicit recovery preserves original question and independent edited reformulation",async()=>{
 const e=fake({local:{[key]:legacy()},tabs});await e.api.boot();await e.api.recoverInitial(I);let saved=registry.lookup(e.localData[key],"idea",I);assert.equal(saved.fiche.initial,"Question initiale test");let details=row(e).children.find(x=>x.tagName==="DETAILS");const input=details.children.find(x=>x.tagName==="TEXTAREA");input.value="Reformulation test";await control(details,"Enregistrer la reformulation").emit("click");saved=registry.lookup(e.localData[key],"idea",I);assert.equal(saved.fiche.initial,"Question initiale test");assert.equal(saved.fiche.current,"Reformulation test");assert.equal(saved.stage,"progression");
});
test("unlink persists across reload and cannot be resurrected by old legacy slot",async()=>{
 const e=fake({local:{[key]:legacy(),questSupportRoute:S},tabs});await e.api.boot();await e.api.unlinkSupport(S);assert.equal(registry.lookup(e.localData[key],"support"),null);const next=fake({local:e.localData,session:e.sessionData,tabs});await next.api.boot();assert.equal(registry.lookup(next.localData[key],"support"),null);assert.ok(control(tech(next),"Connecter comme assistance"));
});
test("storage change from another panel updates list independently of tab lookup",async()=>{
 const e=fake({local:{[key]:legacy()},tabs});await e.api.boot();e.failQuery(true);await e.browser.storage.local.set({[key]:registry.drop(e.localData[key],S)});assert.ok(control(tech(e),"Connecter comme assistance"));assert.equal(control(tech(e),"Ouvrir ce chat"),undefined);
});
test("progress survives a navigation-only session save",async()=>{
 const e=fake({local:{[key]:legacy()},session:{"q000DraftWindow:1":{boundPath:"/c/idea-test",dialogueTitle:"Idée test"}},tabs});await e.api.boot();await e.api.saveDraft();assert.equal(registry.lookup(e.localData[key],"idea",I).stage,"progression");
});
test("unknown registry version is not overwritten",async()=>{
 const raw={version:99,entries:[]};const e=fake({local:{[key]:raw},tabs});await e.api.boot();assert.equal(e.api.getState().registryReady,false);assert.equal(e.localData[key].version,99);await e.api.prepareSupport();assert.equal(e.created.length,0);
});
test("HTML IDs referenced by actual sidebar exist and are unique",()=>{assert.equal(new Set(ids).size,ids.length);const used=[...read("extension/quest.mjs").matchAll(/\$\("([^"]+)"\)/g)].map(x=>x[1]);assert.equal(used.filter(id=>!ids.includes(id)).length,0)});

test("corrupted local registry is not silently rewritten",async()=>{
 const raw={version:1,entries:[{role:"idea",route:"https://bad.invalid/c/x"}]};const e=fake({local:{[key]:raw},tabs});await e.api.boot();assert.equal(e.api.getState().registryReady,false);assert.equal(e.localData[key].entries[0].route,raw.entries[0].route);await e.api.prepareSupport();assert.equal(e.created.length,0);
});
test("real opening probe separates role and preserves original line breaks only when requested",()=>{
 const text="INITIALISATION — BAW Journal Bridge / Q-000\n\nMON IDÉE (texte utilisateur) :\nPremière ligne\nDeuxième ligne";
 const make=(fn,raw)=>new Function("location","document","return ("+fn.toString()+")")({origin:"https://chatgpt.com",pathname:"/c/test"},{querySelectorAll:()=>[{innerText:raw,textContent:raw,getClientRects:()=>[1]}]});
 const probe=make(access.inspectIdeaOpening,text);assert.equal(probe("",false).initial,undefined);assert.equal(probe("",true).initial,"Première ligne\nDeuxième ligne");assert.equal(probe("incorrect",true),null);
 assert.equal(make(access.inspectSupportOpening,access.SUPPORT_PROMPT)(access.SUPPORT_PROMPT),true);assert.equal(make(access.inspectSupportOpening,text)(access.SUPPORT_PROMPT),false);assert.equal(make(access.inspectIdeaOpening,access.SUPPORT_PROMPT)("",true),null);
});
test("removing fiche content keeps association and clears the matching persistent copy",async()=>{
 const reg=registry.put(legacy(),{...registry.lookup(legacy(),"idea",I),fiche:{initial:"Initial",current:"Reformulated"}});
 const e=fake({local:{[key]:reg,questPersistentIdea:{idea:"Initial",dialogueTitle:"Idée test",boundPath:"/c/idea-test"}},tabs});await e.api.boot();
 const details=row(e).children.find(x=>x.tagName==="DETAILS");await control(details,"Retirer le contenu de la fiche").emit("click");
 assert.equal(registry.lookup(e.localData[key],"idea",I).fiche,undefined);assert.equal(e.localData.questPersistentIdea,undefined);assert.ok(control(row(e),"Déconnecter ce chat"));
});

test("migration recovers a durable legacy route without any session", async () => {
 const e=fake({local:{questPersistentIdea:{idea:"Initial", dialogueTitle:"Idée test",boundPath:"/c/idea-test"}}});
 await e.api.boot();
 assert.equal(registry.lookup(e.localData[key],"idea",I).fiche.initial,"Initial");
 assert.ok(control(row(e),"Ouvrir ce chat"));
});

test("migration does not copy an unbound legacy idea onto two conversations with identical text", async () => {
 const e=fake({local:{questPersistentIdea:{idea:"Same"}},session:{
  "q000DraftWindow:1":{idea:"Same",boundPath:"/c/idea-test"},
  "q000DraftWindow:2":{idea:"Same",boundPath:"/c/another-idea"}
 }});
 await e.api.boot();
 assert.equal(e.localData[key].entries.length,2);
 assert.ok(e.localData[key].entries.every(entry=>!entry.fiche));
});

test("closing the pending support tab enables explicit creation again", async () => {
 const e=fake();
 await e.api.boot();
 await e.api.prepareSupport();
 e.removeTab(101);
 await drain();
 assert.equal(control(tech(e),"Retrouver l’onglet en attente"),undefined);
 assert.ok(control(tech(e),"Créer une assistance"));
 assert.equal(e.created.length,1);
 await e.api.prepareSupport();
 assert.equal(e.created.length,2);
});

test("pending support and saved linkage are independent across support association and unlink", async () => {
 const e=fake({tabs});
 await e.api.boot();
 await e.api.prepareSupport();
 e.changeTab(101,{url:S,kind:"support"});
 await e.api.associateSupport();
 assert.equal(e.sessionData["q000SupportTab:1"],undefined);
 const detail=tech(e).children.find(x=>x.tagName==="DETAILS");
 await control(detail,"Déconnecter ce chat").emit("click");
 await drain();
 assert.equal(registry.lookup(e.localData[key],"support"),null);
 assert.ok(control(tech(e),"Créer une assistance"));
 assert.equal(e.created.length,1);
});

test("preparation and matching listener leave registry empty until explicit association", async () => {
 const e=fake();
 await e.api.boot();
 e.api.setIdea("Une idée de test");
 await e.nodes.prepare.emit("click");
 await e.nodes.launch.emit("click");
 e.changeTab(101,{url:I,kind:"idea"});
 await e.api.observe();
 assert.equal(e.localData[key].entries.length,0);
 assert.equal(e.api.getState().boundPath,null);
 await e.api.associateMain();
 assert.equal(registry.lookup(e.localData[key],"idea",I).route,I);
 assert.equal(e.api.getState().boundPath,"/c/idea-test");
 assert.equal(e.created.length,1);
});

test("retrieval does not focus a rewritten route or a tab from another window", async () => {
 const e=fake({local:{[key]:legacy()},tabs:[
  {...tabs[1],url:"https://chatgpt.com/g/group/c/support-test"},
  {...tabs[1],id:3,windowId:2}
 ]});
 await e.api.boot();
 await e.api.retrieveDialogue("support",S);
 assert.deepEqual(e.updated,[]);
 assert.equal(e.created[0].url,S);
 assert.equal(e.created[0].windowId,1);
 assert.equal(e.scripts.length,0);
});

test("switching tabs updates active status without deleting an unsaved reformulation", async () => {
 const reg=registry.put(legacy(),{...registry.lookup(legacy(),"idea",I),fiche:{initial:"Initial",current:"Original"}});
 const e=fake({tabs,local:{[key]:reg}});
 await e.api.boot();
 await e.api.refreshDialogueNav();
 const details=row(e).children.find(x=>x.tagName==="DETAILS");
 const editor=details.children.find(x=>x.tagName==="TEXTAREA");
 editor.value="Révision non enregistrée";
 e.activate(2);
 await e.api.refreshDialogueNav();
 assert.ok(tech(e).children[1].textContent.includes("Actif"));
 assert.strictEqual(row(e).children.find(x=>x.tagName==="DETAILS"),details);
 assert.equal(editor.value,"Révision non enregistrée");
});

test("retry never opens an assistance and never injects a sent dialogue", async () => {
 const e=fake();
 await e.api.boot();
 await e.api.retrySupport();
 assert.equal(e.created.length,0);
 await e.api.prepareSupport();
 const count=e.scripts.length;
 e.changeTab(101,{url:S,kind:"support"});
 await e.api.retrySupport();
 await e.api.retrievePendingSupport();
 assert.equal(e.created.length,1);
 assert.equal(e.scripts.length,count);
 assert.equal(e.localData[key].entries.length,0);
});

test("later dedicated user marker links only the prepared identity on either route",()=>{
 const id="0123456789ab", title="Idée test";
 const expected=core.buildPrompt("Idée test",{identity:id,title});
 const marker="Repère BJB-"+id+" · rôle projet · Nom local : "+title+" Fin du repère BJB.";
 const make=(path,users,assistant=[],origin="https://chatgpt.com")=>new Function("location","document","return ("+access.inspectIdeaOpening.toString()+")")(
  {origin,pathname:path},{querySelectorAll:s=>s.includes('"user"')?users.map(x=>typeof x==="string"?{innerText:x,textContent:x,contains:()=>false,getClientRects:()=>[1]}:x):assistant});
 for(const path of ["/c/idea-test","/g/project-test/c/idea-test"]){
  const route="https://chatgpt.com"+path;
  assert.equal(make(path,["Début",marker])(expected,false,route)?.id,id);
  assert.equal(make(path,["Début",marker])("",false,route),null);
  assert.equal(make(path,["Début","Citation : "+marker])(expected,false,route),null);
  assert.equal(make(path,["Début","> "+marker])(expected,false,route),null);
  assert.equal(make(path,["Début",{innerText:marker,getClientRects:()=>[1],querySelector:()=>({})}])(expected,false,route),null);
  assert.equal(make(path,["Début"],[marker])(expected,false,route),null);
  assert.equal(make(path,["Début",marker,marker.replace(id,"a123456789ab")])(expected,false,route),null);
  assert.equal(make(path,["Début",marker],[],"https://other.invalid")(expected,false,route),null);
 }
});

test("project alias retains the confirmed address and cannot take another role",()=>{
 const alias="https://chatgpt.com/g/project-test/c/idea-test";
 const reg=registry.put(legacy(),{role:"idea",route:alias,title:"Alias"});
 assert.equal(registry.lookup(reg,"idea",alias).route,I);
 assert.equal(reg.entries.length,2);
 assert.throws(()=>registry.put(reg,{role:"support",route:alias}),/ROLE_CONFLICT/);
});

test("delayed save from window two cannot restore withdrawn fiche or copy",async()=>{
 const reg=registry.put(legacy(),{...registry.lookup(legacy(),"idea",I),fiche:{initial:"Initial",current:"Initial"}});
 const local={[key]:reg,questPersistentIdea:{idea:"Initial",boundPath:"/c/idea-test"}};
 const e=fake({local,session:{"q000DraftWindow:2":{idea:"Initial",boundPath:"/c/idea-test",persistIdea:true}},windowId:2});
 const first=fake({shared:e.shared,windowId:1});
 await first.api.boot();await e.api.boot();
 const original=e.browser.storage.session.set;
 let enter,release;
 const entered=new Promise(resolve=>enter=resolve), gate=new Promise(resolve=>release=resolve);
 e.browser.storage.session.set=async obj=>{enter();await gate;return original(obj);};
 const pending=e.api.saveDraft();
 await entered;
 const details=row(first).children.find(x=>x.tagName==="DETAILS");
 await control(details,"Retirer le contenu de la fiche").emit("click");
 release();await pending;
 assert.equal(registry.lookup(e.localData[key],"idea",I).fiche,undefined);
 assert.equal(e.localData.questPersistentIdea,undefined);
 const restarted=fake({local:e.localData,session:e.sessionData,windowId:2});
 await restarted.api.boot();await restarted.api.saveDraft();
 assert.equal(registry.lookup(restarted.localData[key],"idea",I).fiche,undefined);
 assert.equal(restarted.nodes["persist-idea"].checked,false);
});

test("voluntary idea edit updates current, preserves initial, and survives a stale window save",async()=>{
 const reg=registry.put(legacy(),{...registry.lookup(legacy(),"idea",I),fiche:{initial:"Initial",current:"Initial"}});
 const e=fake({local:{[key]:reg,questPersistentIdea:{idea:"Initial",boundPath:"/c/idea-test"}},session:Object.fromEntries([1,2].map(id=>["q000DraftWindow:"+id,{idea:"Initial",boundPath:"/c/idea-test",persistIdea:true}]))});
 const stale=fake({shared:e.shared,windowId:2});
 await e.api.boot();await stale.api.boot();
 e.api.setIdea("Modification volontaire");
 await e.nodes.idea.emit("input");await e.api.saveDraft();await stale.api.saveDraft();
 assert.deepEqual(registry.lookup(e.localData[key],"idea",I).fiche,{initial:"Initial",current:"Modification volontaire"});
});

test("migration deduplicates aliases and preserves the first confirmed address and opt-in",async()=>{
 const alias="/g/fixture-project/c/idea-test";
 const e=fake({local:{questPersistentIdea:{idea:"Initial",boundPath:alias}},session:{
  "q000DraftWindow:2":{idea:"Initial",boundPath:"/c/idea-test",replySeen:true},
  "q000DraftWindow:3":{idea:"Initial",boundPath:"/c/idea-test",prepared:true}
 }});
 await e.api.boot();
 const entry=registry.lookup(e.localData[key],"idea",I);
 assert.equal(e.localData[key].entries.length,1);
 assert.equal(entry.route,"https://chatgpt.com"+alias);
 assert.equal(entry.stage,"progression");
 assert.equal(entry.fiche.initial,"Initial");
});

test("project route works in support and observation probes with exact address checks",()=>{
 const path="/g/fixture-project/c/support-test",route="https://chatgpt.com"+path;
 const location={origin:"https://chatgpt.com",pathname:path};
 const document={querySelector:()=>null,querySelectorAll:s=>s.includes('"user"')?[
  {innerText:access.SUPPORT_PROMPT,getClientRects:()=>[1]}
 ]:[]};
 const run=fn=>new Function("location","document","return ("+fn.toString()+")")(location,document);
 assert.equal(run(access.inspectSupportOpening)(access.SUPPORT_PROMPT,route),true);
 assert.equal(run(access.inspectSupportOpening)(access.SUPPORT_PROMPT,S),false);
 assert.equal(run(core.inspectChat)("",false,false,"",false,false,"",path).code,"page");
 assert.equal(run(core.inspectChat)("",false,false,"",false,false,"","/c/support-test").code,"wrong-page");
 assert.equal(core.normalizeDraft({boundPath:path}).boundPath,path);
});

test("revoke, regrant and unlink invalidate queued edits and survive empty session on restart",async()=>{
 const reg=registry.put(legacy(),{...registry.lookup(legacy(),"idea",I),fiche:{initial:"Initial",current:"Initial"}});
 const first=fake({local:{[key]:reg,questPersistentIdea:{idea:"Initial",boundPath:"/c/idea-test"}},session:Object.fromEntries([1,2].map(n=>["q000DraftWindow:"+n,{idea:"Initial",boundPath:"/c/idea-test",persistIdea:true}]))});
 const second=fake({shared:first.shared,windowId:2});
 await first.api.boot();await second.api.boot();
 const original=second.browser.storage.session.set;
 let enter,release;
 const entered=new Promise(resolve=>enter=resolve),gate=new Promise(resolve=>release=resolve);
 second.browser.storage.session.set=async obj=>{enter();await gate;return original(obj);};
 second.api.setIdea("Modification avant le retrait");
 await second.nodes.idea.emit("input");await entered;
 first.nodes["persist-idea"].checked=false;
 await first.nodes["persist-idea"].emit("change");
 assert.equal(registry.lookup(first.localData[key],"idea",I).fiche,undefined);
 first.api.setIdea("Nouveau consentement");
 first.nodes["persist-idea"].checked=true;
 await first.nodes["persist-idea"].emit("change");
 release();await second.api.saveDraft();
 assert.equal(registry.lookup(first.localData[key],"idea",I).fiche.current,"Nouveau consentement");
 const restored=fake({local:first.localData,tabs});
 await restored.api.boot();
 assert.equal(restored.nodes.idea.value,"Nouveau consentement");
 assert.equal(restored.nodes["persist-idea"].checked,true);
 await first.api.forgetStoredMain(I);
 await second.api.saveDraft();
 const restarted=fake({local:first.localData,session:second.sessionData,windowId:2});
 await restarted.api.boot();
 assert.equal(registry.lookup(restarted.localData[key],"idea",I),null);
 assert.equal(restarted.localData.questPersistentIdea,undefined);
 assert.equal(restarted.nodes["persist-idea"].checked,false);
});

test("concurrent confirmation cannot assign the same identity to idea and support",async()=>{
 const alias="https://chatgpt.com/g/fixture-project/c/idea-test";
 const both=[tabs[0],{...tabs[1],windowId:2,active:true,url:alias}];
 const first=fake({tabs:both});
 const second=fake({shared:first.shared,windowId:2,tabs:both});
 await Promise.all([first.api.boot(),second.api.boot()]);
 await Promise.all([first.api.associateMain(),second.api.associateSupport()]);
 assert.equal(first.localData[key].entries.length,1);
 assert.equal(first.localData[key].entries[0].id,"idea-test");
 assert.equal(first.scripts.filter(x=>x.name==="fillComposer").length,0);
 assert.equal(second.scripts.filter(x=>x.name==="fillComposer").length,0);
});

test("unbound opt-out invalidates the slot token held by a queued save in another window",async()=>{
 const initial={idea:"Idée avant liaison",boundPath:null};
 const first=fake({local:{questPersistentIdea:initial}});
 const second=fake({shared:first.shared,windowId:2});
 await first.api.boot();await second.api.boot();
 const original=second.browser.storage.session.set;
 let enter,release;
 const entered=new Promise(resolve=>enter=resolve),gate=new Promise(resolve=>release=resolve);
 second.browser.storage.session.set=async obj=>{enter();await gate;return original(obj);};
 const pending=second.api.saveDraft();
 await entered;
 first.nodes["persist-idea"].checked=false;
 await first.nodes["persist-idea"].emit("change");
 release();await pending;
 assert.equal(first.localData.questPersistentIdea,undefined);
 assert.equal(second.nodes["persist-idea"].checked,false);
});

function panelsWithFiche() {
 const reg=registry.put(legacy(),{...registry.lookup(legacy(),"idea",I),fiche:{initial:"Initial",current:"Initial"}});
 const first=fake({tabs,local:{[key]:reg,questPersistentIdea:{boundPath:"/c/idea-test"}}});
 return [first,fake({tabs,shared:first.shared,windowId:2})];
}

test("a stale idea edit reports a conflict and keeps the local text across panel reload",async()=>{
 const [a,b]=panelsWithFiche();
 await a.api.boot();await b.api.boot();
 a.api.setIdea("Modification A");await a.nodes.idea.emit("input");await a.api.saveDraft();
 b.api.setIdea("Modification B");await b.nodes.idea.emit("input");await b.api.saveDraft();
 assert.equal(registry.lookup(a.localData[key],"idea",I).fiche.current,"Modification A");
 assert.equal(b.nodes.idea.value,"Modification B");
 assert.match(b.nodes["draft-state"].textContent,/conflit/i);
 const reloaded=fake({local:a.localData,session:b.sessionData,windowId:2});
 await reloaded.api.boot();
 assert.equal(reloaded.nodes.idea.value,"Modification B");
 assert.match(reloaded.nodes["draft-state"].textContent,/conflit/i);
});

test("ordinary save from a stale panel cannot restore a previous title",async()=>{
 const [a,b]=panelsWithFiche();
 await a.api.boot();await b.api.boot();
 a.nodes["dialogue-name"].value="Nouveau titre";
 await a.nodes["dialogue-name"].emit("input");await a.api.saveDraft();
 await b.api.saveDraft();
 assert.equal(registry.lookup(a.localData[key],"idea",I).title,"Nouveau titre");
});

test("quick opt-in and opt-out before the unbound slot is written leaves no persistent copy",async()=>{
 const a=fake();
 await a.api.boot();a.api.setIdea("Brouillon synthétique");
 a.nodes["persist-idea"].checked=true;
 const enable=a.nodes["persist-idea"].emit("change");
 a.nodes["persist-idea"].checked=false;
 const disable=a.nodes["persist-idea"].emit("change");
 await Promise.all([enable,disable]);
 assert.equal(a.localData.questPersistentIdea,undefined);
 assert.equal(a.nodes["persist-idea"].checked,false);
});

test("quick bound opt-out then opt-in ends with a fiche and a checked control",async()=>{
 const [a]=panelsWithFiche();
 await a.api.boot();
 a.nodes["persist-idea"].checked=false;
 const disable=a.nodes["persist-idea"].emit("change");
 a.nodes["persist-idea"].checked=true;
 const enable=a.nodes["persist-idea"].emit("change");
 await Promise.all([disable,enable]);
 assert.ok(registry.lookup(a.localData[key],"idea",I).fiche);
 assert.equal(a.nodes["persist-idea"].checked,true);
});

test("a legacy Q-000 can contain quoted code in the idea, but the opening itself must be unquoted",()=>{
 const idea="Une idée synthétique\nExemple de code";
 const text=core.buildPrompt(idea);
 const quote={};
 const make=prefix=>{
  const node={innerText:text,querySelector:()=>quote,getClientRects:()=>[1]};
  const document={querySelectorAll:()=>[node],createRange:()=>({
   selectNodeContents(){},setEndBefore(){},toString:()=>prefix
  })};
  return new Function("location","document","return ("+access.inspectIdeaOpening.toString()+")")(
   {origin:"https://chatgpt.com",pathname:"/c/idea-test"},document);
 };
 assert.equal(make(text.split("Exemple de code")[0])("",true)?.initial,idea);
 assert.equal(make("")("",true),null);
});

test("an edit queued before unlink cannot change a newly associated copy at the same address",async()=>{
 const [a,b]=panelsWithFiche();
 await a.api.boot();await b.api.boot();
 const original=b.browser.storage.session.set;
 let enter,release;
 const entered=new Promise(resolve=>enter=resolve),gate=new Promise(resolve=>release=resolve);
 b.browser.storage.session.set=async obj=>{enter();await gate;return original(obj);};
 b.api.setIdea("Modification retardée");await b.nodes.idea.emit("input");await entered;
 await a.api.forgetStoredMain(I);
 a.api.setIdea("Nouvelle liaison");a.nodes["persist-idea"].checked=true;
 await a.nodes["persist-idea"].emit("change");
 assert.ok(a.localData.questPersistentIdea.consent);
 await a.api.associateMain();
 const linked=registry.lookup(a.localData[key],"idea",I);
 assert.ok(linked.linkRevision);
 assert.deepEqual(linked.fiche,{initial:"Nouvelle liaison",current:"Nouvelle liaison"});
 release();await b.api.saveDraft();
 assert.deepEqual(registry.lookup(a.localData[key],"idea",I),linked);
 assert.equal(b.nodes.idea.value,"Modification retardée");
});

test("legacy registry without revisions loads its fiche and rejects a conflicting stale recovery",async()=>{
 const [a,b]=panelsWithFiche();
 await a.api.boot();await b.api.boot();
 const before=registry.lookup(a.localData[key],"idea",I);
 assert.equal(before.ficheRevision,undefined);
 assert.equal(a.nodes.idea.value,before.fiche.current);
 await a.api.recoverInitial(I);
 assert.deepEqual(registry.lookup(a.localData[key],"idea",I),before);
 a.nodes["persist-idea"].checked=false;
 await a.nodes["persist-idea"].emit("change");
 const next=fake({tabs,local:a.localData,session:b.sessionData,windowId:2});
 await next.api.boot();
 assert.equal(next.nodes["persist-idea"].checked,false);
 assert.equal(registry.lookup(next.localData[key],"idea",I).fiche,undefined);
});

test("a contradictory later user turn cannot hide behind an alternate role attribute",()=>{
 const expected=core.buildPrompt("Idée test",{identity:"0123456789ab",title:"Idée test"});
 const marker=access.preparedIdeaMarker(expected);
 const turn=(attribute,raw)=>({attribute,innerText:raw,getClientRects:()=>[1]});
 const first=turn("data-message-author-role","Message précédent");
 const matching=turn("data-message-author-role",marker);
 const contradiction=turn("data-turn",marker.replace("0123456789ab","123456789abc"));
 const assistant=turn("assistant",contradiction.innerText);
 let nodes=[first,matching,contradiction,assistant];
 const document={querySelectorAll:selector=>nodes.filter(n=>selector.includes(n.attribute+"="))};
 const probe=new Function("location","document","return ("+access.inspectIdeaOpening.toString()+")")(
  {origin:"https://chatgpt.com",pathname:"/c/idea-test"},document);
 assert.equal(probe(expected),null);
 nodes=[first,matching,assistant];
 assert.equal(probe(expected)?.later,true);
 nodes=[matching,assistant];
 assert.equal(probe(expected),null);
});

test("REC-002 places the idea before dialogues and the separate follow-up panel",()=>{
 const html=read("extension/quest.html");
 const idea=html.indexOf('id="idea-panel"');
 const dialogues=html.indexOf('id="dialogue-nav"');
 const follow=html.indexOf('id="listener-panel"');
 assert.ok(idea>=0&&idea<dialogues&&dialogues<follow&&follow<html.indexOf('id="active-quest"'));
 assert.match(html.slice(dialogues,follow),/<\/section>\s*<section class="panel"\s*$/);
});

test("REC-001 aligns comparable actions and returns from assistance without a duplicate",async()=>{
 const e=fake({tabs});await e.api.boot();
 for(const card of [rows(e)[0],tech(e)]){
  assert.match(card.children[2].textContent,/^Connecter /);
  assert.equal(card.children[2].className,"secondary");
 }
 await e.api.associateMain();
 e.activate(2);await e.api.associateSupport();await e.api.refreshDialogueNav();
 for(const card of [row(e),tech(e)]){
  assert.equal(card.children[2].textContent,card===tech(e)?"Déconnecter ce chat":"Ouvrir ce chat");
  const management=card.children[3];
  assert.equal(management.children[0].textContent,"Gérer l’association");
  assert.equal(management.children[1].textContent,"Déconnecter ce chat");
 }
 assert.equal(tech(e).children[1].textContent,"Associé · Actif");
 const reads=e.scripts.length;
 await control(row(e),"Ouvrir ce chat").emit("click");await drain();
 assert.equal(e.updated.at(-1).id,1);
 assert.equal(e.created.length,0);
 assert.equal(e.scripts.length,reads);
 assert.ok(control(row(e),"Déconnecter ce chat"));
});

test("local idea and voluntary follow-up distinguish active, followed and revoked",async()=>{
 const e=fake({tabs});await e.api.boot();
 e.api.setIdea("Créer une bibliothèque pour mes plantes fictives");
 await e.nodes.prepare.emit("click");await drain();
 assert.ok(e.nodes.preview.value.includes("plantes fictives"));
 assert.equal(e.scripts.length,0);
 await e.api.associateMain();
 await e.nodes["resume-observe"].emit("click");await e.api.refreshDialogueNav();
 assert.match(rows(e)[0].children[1].textContent,/ · Actif · Suivi$/);
 assert.match(e.nodes["listener-chat"].textContent,/Chat lu :/);
 e.activate(2);await e.api.refreshDialogueNav();
 assert.match(rows(e)[0].children[1].textContent,/ · Suivi$/);
 assert.doesNotMatch(rows(e)[0].children[1].textContent,/Actif/);
 const reads=()=>e.scripts.filter(x=>x.name==="inspectChat").length;
 const beforeRevoke=reads();
 e.allow(false);await e.api.observe();await drain();
 assert.equal(e.api.getState().observing,false);
 assert.doesNotMatch(rows(e)[0].children[1].textContent,/Suivi/);
 assert.equal(e.nodes["listener-chat"].textContent,"Chat sélectionné : Idée test");
 assert.equal(reads(),beforeRevoke);
 e.allow(true);e.activate(1);await e.nodes["resume-observe"].emit("click");await drain();
 assert.equal(e.api.getState().observing,true);
 const beforeNavigation=reads();
 e.changeTab(1,{url:J});await e.api.observe();await drain();
 assert.equal(e.api.getState().observing,false);
 assert.equal(reads(),beforeNavigation);
 assert.equal(e.created.length,0);
});

test("Retrouver refuses to create a duplicate when Firefox hides an existing address",async()=>{
 const e=fake({local:{[key]:legacy()},tabs:[tabs[0],{...tabs[1],url:undefined}]});
 e.allow(false);
 await e.api.boot();
 await e.api.retrieveDialogue("support",S);
 assert.equal(e.created.length,0);
 assert.match(e.nodes["dialogue-action-status"].textContent,/Firefox masque/);
 e.changeTab(2,{url:S});
 await e.api.retrieveDialogue("support",S);
 assert.equal(e.updated.at(-1).id,2);
 assert.equal(e.created.length,0);
});

test("an active existing dialogue without Q-000 can be explicitly associated for navigation",async()=>{
 const existing={...tabs[0],url:J,kind:"ordinary",title:"Conversation existante"};
 const e=fake({tabs:[existing,tabs[1]]});await e.api.boot();await e.api.refreshDialogueNav();
 assert.match(e.nodes["dialogue-active"].textContent,/Chat actif : .* · non connecté/);
 e.api.setIdea("Organisation fictive");await e.nodes.prepare.emit("click");await drain();
 const reads=e.scripts.length;
 await e.api.associateMain();await drain();
 assert.equal(e.nodes["dialogue-action-status"].textContent,"Chat connecté. Lecture désactivée.");
 const saved=registry.lookup(e.localData[key],"idea",J);
 assert.equal(saved.route,J);
 assert.equal(saved.fiche,undefined);
 assert.equal(e.api.getState().boundPath,null);
 assert.equal(e.api.getState().observing,false);
 assert.equal(e.scripts.length,reads+2);
 assert.equal(e.created.length,0);
 const reloaded=fake({tabs:[existing,tabs[1]],local:e.localData,session:e.sessionData});await reloaded.api.boot();
 await reloaded.api.retrieveDialogue("idea",J);
 assert.equal(reloaded.updated.at(-1).id,1);
 assert.equal(reloaded.created.length,0);
});

test("connecting rechecks the active chat and permission after probing",async()=>{
 const existing={...tabs[0],url:J,kind:"ordinary"};
 for(const revoke of [false,true]){
  const e=fake({tabs:[existing,tabs[1]]});await e.api.boot();
  const probe=e.browser.scripting.executeScript;
  e.browser.scripting.executeScript=async args=>{
   const result=await probe(args);
   if(revoke)e.allow(false);else e.activate(2);
   return result;
  };
  await e.api.associateMain();
  assert.match(e.nodes["dialogue-action-status"].textContent,revoke?/Autorisation retirée/:/chat actif .*a changé/);
  assert.equal(e.localData[key].entries.length,0);
 }
});

test("prefill and connecting a chat do not start reading or timing",async()=>{
 const e=fake();await e.api.boot();
 e.api.setIdea("Organisation fictive");await e.nodes.prepare.emit("click");await drain();
 await e.nodes.launch.emit("click");await drain();
 assert.match(e.nodes["launch-diagnostic"].textContent,/^Q0_FILLED/);
 e.changeTab(101,{url:J,kind:"ordinary",title:"Conversation existante"});
 await e.api.associateMain();await drain();
 assert.equal(registry.lookup(e.localData[key],"idea",J)?.route,J);
 assert.equal(e.api.getState().observing,false);
 assert.equal(e.nodes["resume-observe"].hidden,true);
 assert.equal(e.nodes["reading-metrics"].hidden,true);
 assert.equal(e.scripts.filter(x=>x.name==="inspectChat").length,0);
 assert.equal(e.created.length,1);
});

test("the already-associated active dialogue never invites a second association",async()=>{
 const existing={...tabs[0],kind:"ordinary"};
 const e=fake({tabs:[existing,tabs[1]],local:{[key]:legacy()}});await e.api.boot();await e.api.refreshDialogueNav();
 const placeholder=rows(e).find(card=>control(card,"Connecter ce chat"));
 assert.equal(placeholder.hidden,true);
 assert.match(row(e).children[1].textContent,/Associé.*Actif/);
 assert.equal(e.nodes["dialogue-active"].textContent,"Chat actif : Idée test");
 const reads=e.scripts.length;
 await e.api.associateMain();
 assert.equal(e.scripts.length,reads);
 assert.equal(e.nodes["dialogue-action-status"].textContent,"");
});

test("the first screen defers chat, assistance, reading and timing",async()=>{
 const e=fake({tabs});await e.api.boot();
 assert.equal(e.nodes["dialogue-nav"].hidden,true);
 assert.equal(e.nodes["hero"].hidden,true);
 e.api.setIdea("Organisation fictive");await e.nodes.prepare.emit("click");await drain();
 assert.equal(e.nodes["dialogue-nav"].hidden,false);
 assert.equal(e.nodes["support-fold"].hidden,true);
 assert.equal(e.nodes["listener-shortcut"].hidden,true);
 await e.api.associateMain();await drain();
 assert.equal(e.nodes["support-fold"].hidden,false);
 assert.equal(tech(e).hidden,true);
 assert.equal(e.nodes["listener-shortcut"].hidden,false);
 assert.equal(e.nodes["listener-panel"].hidden,true);
 await e.nodes["listener-shortcut"].emit("click");
 assert.equal(e.nodes["listener-panel"].hidden,false);
 assert.equal(e.nodes["reading-metrics"].hidden,true);
 assert.equal(e.api.getState().observing,false);
});

test("disconnecting the active chat removes its link without closing or creating a tab",async()=>{
 const e=fake({tabs,local:{[key]:legacy()}});await e.api.boot();await e.api.refreshDialogueNav();
 const card=row(e);
 assert.equal(card.children[3].children[1].hidden,true);
 await control(card,"Déconnecter ce chat").emit("click");await drain();
 assert.equal(registry.lookup(e.localData[key],"idea",I),null);
 assert.ok(registry.lookup(e.localData[key],"support",S));
 assert.equal(e.created.length,0);
 assert.equal(e.updated.length,0);
 assert.ok(control(rows(e)[0],"Connecter ce chat"));
});

test("REC-P0-003: actual connect button reactivates without another tab event",async()=>{
 const e=fake();await e.api.boot();
 e.api.setIdea("Semis");await e.nodes.prepare.emit("click");await drain();
 await e.nodes.launch.emit("click");await drain();
 const button=control(rows(e)[0],"Connecter ce chat");
 assert.equal(button.disabled,false);
 e.changeTab(101,{url:J,kind:"idea"});
 await button.emit("click");await drain();
 assert.equal(registry.lookup(e.localData[key],"idea",J)?.route,J);
 assert.equal(e.api.getState().observing,false);
});
test("REC-P0-003: a completed about:blank before the root is transient",async()=>{
 const e=fake();await e.api.boot();
 e.api.setIdea("Semis");await e.nodes.prepare.emit("click");
 const get=e.browser.tabs.get;let first=true;
 e.browser.tabs.get=async id=>{const tab=await get(id);if(first){first=false;tab.url="about:blank"}return tab};
 await e.nodes.launch.emit("click");
 assert.match(e.nodes["launch-diagnostic"].textContent,/^Q0_FILLED/);
});
test("REC-P0-003: editor losing its content does not report success or write twice",async()=>{
 const e=fake();await e.api.boot();
 e.api.setIdea("Semis");await e.nodes.prepare.emit("click");
 const probes=[];
 e.browser.scripting.executeScript=async({args})=>{
  probes.push(!!args[1]);return [{result:{code:args[1]?"ready":"filled"}}];
 };
 await e.nodes.launch.emit("click");
 assert.deepEqual(probes,[false,true]);
 assert.match(e.nodes["launch-diagnostic"].textContent,/Q0_NOT_RETAINED/);
 assert.equal(e.nodes["prepare-options"].open,true);
});
test("REC-P0-003: copy exactly the preview before opening, never after permission denial",async()=>{
 for(const allowed of [true,false]){
  const e=fake();await e.api.boot();e.allow(allowed);
  e.api.setIdea("Semis");await e.nodes.prepare.emit("click");
  const copies=[];
  e.clipboard.writeText=async text=>copies.push([text,e.created.length]);
  await e.nodes.launch.emit("click");
  assert.deepEqual(copies,allowed?[[e.nodes.preview.value,0]]:[]);
  assert.equal(e.created.length,Number(allowed));
  assert.equal(control(rows(e)[0],"Connecter ce chat").disabled,false);
 }
});
test("REC-P0-003: pending address and failed probe give actionable feedback without a link",async()=>{
 const e=fake({tabs:[{...tabs[0],url:"https://chatgpt.com/"}]});await e.api.boot();
 e.api.setIdea("Semis");await e.nodes.prepare.emit("click");await drain();
 const click=async()=>{await control(rows(e)[0],"Connecter ce chat").emit("click");await drain()};
 await click();
 assert.match(e.nodes["dialogue-action-status"].textContent,/adresse permanente/);
 e.changeTab(1,{url:I});
 e.browser.scripting.executeScript=async()=>[{error:"private context"}];
 await click();
 assert.match(e.nodes["dialogue-action-status"].textContent,/non confirmée \(repère\)/);
 assert.equal(e.localData[key].entries.length,0);
});
