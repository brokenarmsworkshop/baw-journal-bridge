import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
// Execute the actual sidebar and data modules with a deterministic fake browser.
// Layout, Firefox user-gesture behavior, provider DOM and real storage are not simulated faithfully.
const read=p=>readFileSync(p,"utf8");
const strip=s=>s.replace(/^import .*;\s*$/gm,"").replace(/^export /gm,"");
function load(p,deps={}){const raw=read(p),names=[...raw.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class)\s+(\w+)/gm)].map(x=>x[1]);return new Function(...Object.keys(deps),strip(raw)+"\nreturn {"+names.join(",")+"};")(...Object.values(deps));}
const access=load("extension/tool-access.mjs",{URL}),registry=load("extension/dialogue-registry.mjs"),state=load("extension/quest-state.mjs"),core=load("extension/quest-core.mjs",{...access,...state,URL});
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
function fake({local={},session={},tabs=[],privateWindow=false,queryFailure=false,writeFailure=false}={}){
 const nodes=Object.fromEntries(ids.map(id=>[id,new El()]));const doc={getElementById:id=>nodes[id]||null,createElement:t=>new El(t),documentElement:new El(),body:new El(),addEventListener:noop,hidden:false};
 const win={addEventListener:noop,matchMedia:()=>({matches:false})};
 let currentTabs=clone(tabs),created=[],updated=[],scripts=[],listeners=[],localData=clone(local),sessionData=clone(session),failWrite=writeFailure,failQuery=queryFailure,allow=true;
 const event=()=>({handlers:[],addListener(fn){this.handlers.push(fn)},removeListener:noop,emit(...args){this.handlers.forEach(fn=>fn(...args))}});
 const storage=(getData,area)=>({async get(keys){const data=getData();if(keys===null||keys===undefined)return clone(data);if(typeof keys==="string")keys=[keys];return Object.fromEntries(keys.filter(k=>Object.hasOwn(data,k)).map(k=>[k,clone(data[k])]));},async set(obj){if(area==="local"&&failWrite)throw Error("storage");const data=getData(),changes={};for(const [k,v] of Object.entries(obj)){changes[k]={oldValue:data[k],newValue:clone(v)};data[k]=clone(v);}for(const fn of listeners)fn(changes,area);},async remove(keys){if(typeof keys==="string")keys=[keys];const data=getData(),changes={};for(const k of keys){if(Object.hasOwn(data,k)){changes[k]={oldValue:data[k]};delete data[k];}}for(const fn of listeners)fn(changes,area);}});
 const browser={storage:{local:storage(()=>localData,"local"),session:storage(()=>sessionData,"session"),onChanged:{addListener:fn=>listeners.push(fn)}},runtime:{id:"lab-journal-bridge",getManifest:()=>({version:"test"}),getPlatformInfo:async()=>({os:"linux"}),getURL:x=>"moz-extension://fake/"+x},windows:{getCurrent:async()=>({id:1,incognito:privateWindow}),get:async()=>({id:1,incognito:privateWindow}),getAll:async()=>[],update:async()=>{},onCreated:event(),onRemoved:event()},tabs:{async query(filter){if(failQuery)throw Error("tab query");return currentTabs.filter(t=>(!filter.windowId||t.windowId===filter.windowId)&&(!filter.active||t.active)).map(clone);},async get(id){const t=currentTabs.find(t=>t.id===id);if(!t)throw Error("tab missing");return clone(t);},async update(id,patch){updated.push({id,patch});const tab=currentTabs.find(t=>t.id===id);if(!tab)throw Error("tab missing");if(patch.active)currentTabs.forEach(t=>{if(t.windowId===tab.windowId)t.active=false;});Object.assign(tab,patch);return clone(tab);},async create(patch){created.push(clone(patch));const tab={id:100+created.length,windowId:patch.windowId||1,incognito:false,status:"complete",...patch};currentTabs.forEach(t=>t.active=false);currentTabs.push(tab);return clone(tab);},onActivated:event(),onCreated:event(),onRemoved:event(),onUpdated:event(),onAttached:event(),onDetached:event()},permissions:{request:async()=>allow,contains:async()=>allow,onRemoved:event()},scripting:{async executeScript({target,func,args}){scripts.push({id:target.tabId,name:func.name});const tab=currentTabs.find(t=>t.id===target.tabId);if(func.name==="inspectIdeaOpening")return [{result:tab?.kind==="idea"?{matched:true,title:"Idée test",...(args?.[1]?{initial:"Question initiale test"}:{})}:null}];if(func.name==="inspectChat")return [{result:{code:"sent",layout:"roles",users:1,replies:0}}];if(func.name==="inspectSupportOpening")return [{result:tab?.kind==="support"}];return [{result:{code:"filled"}}];}}};
 // Serialize locks with the same name; separate lock names remain independent.
 const locks=new Map(),nav={locks:{request(n,fn){const prior=locks.get(n)||Promise.resolve();const next=prior.catch(()=>{}).then(fn);locks.set(n,next);return next;}},clipboard:{writeText:async()=>{}}};
 const dependencies={...access,...registry,...state,...core,document:doc,window:win,browser,navigator:nav,URL,setInterval:noop,setTimeout:noop,createLivingEngine:()=>new Proxy({},{get:()=>noop}),opportunityNotice:()=>null};
 const source=strip(read("extension/quest.mjs")).replace(/\bboot\(\);\s*$/,"");
 const api=new Function(...Object.keys(dependencies),source+"\nreturn {boot,associateMain,associateSupport,retrieveDialogue,prepareSupport,retrySupport,retrievePendingSupport,observe,forgetStoredMain,unlinkSupport,refreshDialogueNav,saveDraft,recoverInitial,getState:()=>({ready,registryReady,boundPath,storedRegistry,observing,supportSavedRoute,privateWindow}),setIdea:(x)=>{$(\"idea\").value=x;}};")(...Object.values(dependencies));
 return {api,nodes,created,updated,scripts,localData,sessionData,browser,failWrite:v=>failWrite=v,failQuery:v=>failQuery=v,allow:v=>allow=v,activate:id=>currentTabs.forEach(t=>t.active=t.id===id),removeTab:id=>{currentTabs=currentTabs.filter(t=>t.id!==id);browser.tabs.onRemoved.emit(id)},changeTab:(id,patch)=>Object.assign(currentTabs.find(t=>t.id===id),patch)};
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
 await control(rows(e)[0],"Associer le dialogue principal actif").emit("click");await drain();
 assert.equal(e.localData[key].entries.length,1);assert.ok(control(row(e),"Retrouver"));
 e.activate(2);await control(tech(e),"Associer le dialogue technique actif").emit("click");await drain();
 assert.equal(e.localData[key].entries.length,2);assert.ok(control(tech(e),"Retrouver"));assert.equal(control(tech(e),"Créer une assistance"),undefined);
 const count=e.scripts.length;await control(row(e),"Retrouver").emit("click");await drain();await control(tech(e),"Retrouver").emit("click");await drain();
 assert.equal(e.created.length,0);assert.equal(e.scripts.length,count);assert.equal(e.updated.at(-1).id,2);assert.equal(e.api.getState().observing,false);
});
test("migration imports all accessible legacy session ideas and support",async()=>{
 const e=fake({local:{questSupportRoute:S,questPersistentIdea:{idea:"Initial",dialogueTitle:"Idée test"}},session:{"q000DraftWindow:1":{idea:"Initial",dialogueTitle:"Idée test",boundPath:"/c/idea-test",replySeen:true},"q000DraftWindow:9":{idea:"Other",dialogueTitle:"Other",boundPath:"/c/another-idea"}},tabs});await e.api.boot();
 assert.equal(e.localData[key].entries.length,3);assert.equal(registry.lookup(e.localData[key],"idea",I).stage,"progression");assert.equal(registry.lookup(e.localData[key],"idea",I).fiche.initial,"Initial");assert.equal(registry.lookup(e.localData[key],"idea",J).fiche,undefined);assert.ok(control(tech(e),"Retrouver"));
});
test("reload with empty Firefox session preserves routes and never restarts observation",async()=>{
 const e=fake({local:{[key]:legacy()},tabs});await e.api.boot();assert.ok(control(row(e),"Retrouver"));assert.ok(control(tech(e),"Retrouver"));assert.equal(e.api.getState().observing,false);assert.equal(e.scripts.length,0);
});
test("closed associated tab reopens exact URL, no root or injection",async()=>{
 const e=fake({local:{[key]:legacy()},tabs:[]});await e.api.boot();await e.api.retrieveDialogue("support",S);assert.equal(e.created.length,1);assert.equal(e.created[0].url,S);assert.equal(e.scripts.length,0);
});
test("missing association and unavailable tab query never create blank chats",async()=>{
 const e=fake({local:{[key]:legacy()},tabs});await e.api.boot();await e.api.retrieveDialogue("idea",J);assert.equal(e.created.length,0);e.failQuery(true);await e.api.refreshDialogueNav();assert.ok(control(row(e),"Retrouver"));await e.api.retrieveDialogue("support",S);assert.equal(e.created.length,0);
});
test("wrong role and denied permission do not create or associate",async()=>{
 const e=fake({tabs});await e.api.boot();await e.api.associateSupport();assert.equal(e.localData[key].entries.length,0);e.activate(2);await e.api.associateMain();assert.equal(e.localData[key].entries.length,0);e.allow(false);await e.api.associateSupport();assert.equal(e.localData[key].entries.length,0);assert.equal(e.created.length,0);
});
test("storage failure leaves registry and UI unassociated",async()=>{
 const e=fake({tabs});await e.api.boot();e.failWrite(true);await e.api.associateMain();assert.equal(e.localData[key].entries.length,0);assert.equal(e.api.getState().boundPath,null);assert.ok(control(rows(e)[0],"Associer le dialogue principal actif"));assert.equal(e.created.length,0);
});
test("private window neither displays stored names nor navigates",async()=>{
 const e=fake({local:{[key]:legacy()},tabs,privateWindow:true});await e.api.boot();assert.equal(row(e),undefined);assert.equal(e.api.getState().registryReady,false);await e.api.retrieveDialogue("support",S);await e.api.associateMain();assert.equal(e.created.length,0);assert.equal(e.scripts.length,0);
});
test("creation is explicit; pending recovery does not prefill a sent thread",async()=>{
 const e=fake({tabs:[]});await e.api.boot();await e.api.prepareSupport();assert.equal(e.created.length,1);assert.equal(e.created[0].url,"https://chatgpt.com/");assert.equal(e.scripts.filter(x=>x.name==="fillComposer").length,1);assert.ok(control(tech(e),"Retrouver l’onglet en attente"));assert.equal(control(tech(e),"Créer une assistance"),undefined);await e.api.prepareSupport();assert.equal(e.created.length,1);
 e.changeTab(101,{url:S,kind:"support"});await e.api.retrievePendingSupport();await e.api.associateSupport();assert.equal(registry.lookup(e.localData[key],"support").route,S);await e.api.prepareSupport();assert.equal(e.created.length,1);assert.equal(e.scripts.filter(x=>x.name==="fillComposer").length,1);
});
test("explicit recovery preserves original question and independent edited reformulation",async()=>{
 const e=fake({local:{[key]:legacy()},tabs});await e.api.boot();await e.api.recoverInitial(I);let saved=registry.lookup(e.localData[key],"idea",I);assert.equal(saved.fiche.initial,"Question initiale test");let details=row(e).children.find(x=>x.tagName==="DETAILS");const input=details.children.find(x=>x.tagName==="TEXTAREA");input.value="Reformulation test";await control(details,"Enregistrer la reformulation").emit("click");saved=registry.lookup(e.localData[key],"idea",I);assert.equal(saved.fiche.initial,"Question initiale test");assert.equal(saved.fiche.current,"Reformulation test");assert.equal(saved.stage,"progression");
});
test("unlink persists across reload and cannot be resurrected by old legacy slot",async()=>{
 const e=fake({local:{[key]:legacy(),questSupportRoute:S},tabs});await e.api.boot();await e.api.unlinkSupport(S);assert.equal(registry.lookup(e.localData[key],"support"),null);const next=fake({local:e.localData,session:e.sessionData,tabs});await next.api.boot();assert.equal(registry.lookup(next.localData[key],"support"),null);assert.ok(control(tech(next),"Associer le dialogue technique actif"));
});
test("storage change from another panel updates list independently of tab lookup",async()=>{
 const e=fake({local:{[key]:legacy()},tabs});await e.api.boot();e.failQuery(true);await e.browser.storage.local.set({[key]:registry.drop(e.localData[key],S)});assert.ok(control(tech(e),"Associer le dialogue technique actif"));assert.equal(control(tech(e),"Retrouver"),undefined);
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
 assert.equal(registry.lookup(e.localData[key],"idea",I).fiche,undefined);assert.equal(e.localData.questPersistentIdea,undefined);assert.ok(control(row(e),"Retrouver"));
});

test("migration recovers a durable legacy route without any session", async () => {
 const e=fake({local:{questPersistentIdea:{idea:"Initial", dialogueTitle:"Idée test",boundPath:"/c/idea-test"}}});
 await e.api.boot();
 assert.equal(registry.lookup(e.localData[key],"idea",I).fiche.initial,"Initial");
 assert.ok(control(row(e),"Retrouver"));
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
 await control(detail,"Retirer la liaison").emit("click");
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

test("returning to the current idea never writes draft state or injects",async()=>{
 const session={"q000DraftWindow:1":{idea:"Test",boundPath:"/c/idea-test"}};
 const e=fake({local:{[key]:legacy()},session,tabs});await e.api.boot();
 await e.api.retrieveDialogue("idea",I);
 assert.deepEqual(e.sessionData,session);
 assert.equal(e.scripts.length,0);
});

test("canceling a stale pending action leaves an assistance linked by another panel",async()=>{
 const e=fake({tabs,session:{"q000SupportTab:1":2}});await e.api.boot();
 await e.browser.storage.local.set({[key]:legacy()});
 await e.api.unlinkSupport();
 assert.equal(registry.lookup(e.localData[key],"support").route,S);
});

test("a successful association clears the pending tab without altering the tab",async()=>{
 const e=fake({tabs,session:{"q000SupportTab:1":2}});await e.api.boot();e.activate(2);
 await e.api.associateSupport();
 assert.equal(registry.lookup(e.localData[key],"support").route,S);
 assert.equal(e.sessionData["q000SupportTab:1"],undefined);
 assert.equal(e.created.length,0);assert.equal(e.updated.length,0);
});

test("closed pending tab does not block explicit preparation after panel reload",async()=>{
 const e=fake({tabs:[],session:{"q000SupportTab:1":99}});await e.api.boot();
 assert.ok(control(tech(e),"Créer une assistance"));
 assert.equal(e.created.length,0);
 await e.api.prepareSupport();
 assert.equal(e.created.length,1);
});

test("external unlink clears local draft binding and prevents subsequent persistent writes",async()=>{
 const local={[key]:legacy(),questPersistentIdea:{idea:"Initial",boundPath:"/c/idea-test"}};
 const session={"q000DraftWindow:1":{idea:"Initial",boundPath:"/c/idea-test",persistIdea:true}};
 const e=fake({local,session,tabs});await e.api.boot();
 await e.browser.storage.local.set({[key]:registry.drop(e.localData[key],I)});
 await e.browser.storage.local.remove("questPersistentIdea");
 await e.api.saveDraft();
 assert.equal(e.api.getState().boundPath,null);
 assert.equal(e.nodes["persist-idea"].checked,false);
 assert.equal(e.localData.questPersistentIdea,undefined);
 assert.equal(registry.lookup(e.localData[key],"idea",I),null);
});

test("migration respects explicit refusal and limits legacy content to its exact route",async()=>{
 const local={questPersistentIdea:{idea:"Identical idea",boundPath:"/c/idea-test"}};
 const session={"q000DraftWindow:1":{idea:"Identical idea",boundPath:"/c/idea-test",persistIdea:false},
                "q000DraftWindow:2":{idea:"Identical idea",boundPath:"/c/another-idea"}};
 const e=fake({local,session,tabs});await e.api.boot();
 assert.equal(e.localData[key].entries.length,2);
 assert.ok(e.localData[key].entries.every(entry=>!entry.fiche));
 assert.equal(e.nodes["persist-idea"].checked,false);
 assert.equal(e.localData.questPersistentIdea,null);
});

test("recovery targets the exact recorded route, not a project URL sharing its conversation ID",async()=>{
 const e=fake({local:{[key]:legacy()},tabs:[{...tabs[0],url:"https://chatgpt.com/g/workspace/c/idea-test"}]});
 await e.api.boot();await e.api.retrieveDialogue("idea",I);
 assert.equal(e.created[0].url,I);
 assert.equal(e.updated.length,0);
 assert.equal(e.scripts.length,0);
});

test("permission probes reject a different route before reading the DOM",()=>{
 const run=(fn,args)=>new Function("location","document","return ("+fn.toString()+")")(
  {origin:"https://chatgpt.com",pathname:"/c/other"},
  {querySelectorAll:()=>assert.fail("unexpected DOM read")}
 )(...args);
 assert.equal(run(access.inspectIdeaOpening,["",true,I]),null);
 assert.ok(!run(access.inspectSupportOpening,[access.SUPPORT_PROMPT,S]));
 assert.deepEqual(run(core.inspectChat,["prompt",false,true,"",false,false,"","/c/idea-test"]),{code:"wrong-page"});
});

test("recognizing a newly sent idea does not associate it or advance its quest",async()=>{
 const e=fake({tabs:[]});await e.api.boot();
 e.api.setIdea("Je souhaite organiser un projet de test.");
 await e.nodes.prepare.emit("click");
 await e.nodes.launch.emit("click");
 assert.equal(e.created.length,1);
 e.changeTab(101,{url:I,kind:"idea"});
 await e.api.observe();
 assert.equal(e.api.getState().observing,false);
 assert.equal(e.api.getState().boundPath,null);
 assert.equal(registry.lookup(e.localData[key],"idea",I),null);
 assert.ok(control(rows(e)[0],"Associer le dialogue principal actif"));
 await e.api.associateMain();
 assert.equal(registry.lookup(e.localData[key],"idea",I).route,I);
 assert.equal(e.api.getState().observing,false);
});

test("three round trips then reopen both exact addresses after closing tabs and panel", async () => {
 const panel=fake({tabs});
 await panel.api.boot();
 await panel.api.associateMain();
 panel.activate(2);
 await panel.api.associateSupport();
 const readsAfterAssociation=panel.scripts.length;
 for(let turn=0;turn<3;turn++){
  await panel.api.retrieveDialogue("support",S);
  await panel.api.retrieveDialogue("idea",I);
 }
 assert.deepEqual(panel.updated.map(t=>t.id),[2,1,2,1,2,1]);
 assert.equal(panel.created.length,0);
 assert.equal(panel.scripts.length,readsAfterAssociation);
 const restored=fake({local:panel.localData,session:panel.sessionData,tabs:[]});
 await restored.api.boot();
 await restored.api.retrieveDialogue("support",S);
 await restored.api.retrieveDialogue("idea",I);
 assert.deepEqual(restored.created.map(t=>t.url),[S,I]);
 assert.equal(restored.scripts.length,0);
 assert.equal(restored.api.getState().observing,false);
});

test("idea association reads the first user message body inside labelled controls and checks its project marker",()=>{
 const make=id=>"INITIALISATION — BAW Journal Bridge / Q-000\nRepère BJB-"+id+" · rôle projet · Nom local : Test Fin du repère BJB.\nNotice.\nMON IDÉE (texte utilisateur) :\nEssai";
 const expected=make("000000000001");
 function probe(text){
  const first={innerText:"Vous avez dit : "+text+" Copier",getClientRects:()=>[1],querySelector:()=>({innerText:text})};
  return new Function("location","document","return ("+access.inspectIdeaOpening.toString()+")")(
   {origin:"https://chatgpt.com",pathname:"/c/test"},{querySelectorAll:()=>[first]})(expected,false);
 }
 assert.equal(probe(expected.replace("Notice.","Notice relue.")).id,"000000000001");
 assert.equal(probe(make("000000000002")),null);
 assert.equal(probe(access.SUPPORT_PROMPT),null);
 assert.equal(probe(expected).initial,undefined);
});

test("click gives immediate visible feedback then explains an unrecognized opening",async()=>{
 const e=fake({tabs:[{...tabs[0],kind:"other"}]});
 await e.api.boot();
 const status=e.nodes["dialogue-action-status"];
 const click=control(rows(e)[0],"Associer le dialogue principal actif").emit("click");
 assert.match(status.textContent,/Vérification/);
 await click; await drain();
 assert.match(status.textContent,/Premier message Q-000 non reconnu/);
 assert.equal(e.localData[key].entries.length,0);
});
