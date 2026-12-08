import test from "node:test";import assert from "node:assert/strict";import vm from "node:vm";import fs from "node:fs";
const code=fs.readFileSync(new URL("../extension/auto-listener.js",import.meta.url),"utf8"),url="https://chatgpt.com/c/abc";
const tick=()=>new Promise(r=>setImmediate(r));
function fixture({opt=true,allowed=true,text="Transmission à A07\nTransmission vers A07\nTransmission à A10"}={}){
 let reads=0,observer=0,scanTimer,allowedNow=allowed;const sent=[],changes=new Set(),queries=new Set();
 const route={url,role:"A00",project:"demo",listener:opt};
 const ev=s=>({addListener:f=>s.add(f),removeListener:f=>s.delete(f)});
 const ctx=vm.createContext({location:{origin:"https://chatgpt.com",pathname:"/c/abc"},document:{body:{},querySelectorAll:()=>{reads++;return [{innerText:text}];}},
 browser:{storage:{local:{get:async()=>({routes:[route]})},onChanged:ev(changes)},runtime:{onMessage:ev(queries),sendMessage:async m=>{sent.push(m);return m.type==="BAW_CHECK"?allowedNow:undefined;}}},
 MutationObserver:class{observe(){observer++;}disconnect(){observer--;}},setTimeout:f=>0,clearTimeout(){},setInterval:f=>{scanTimer=f;return 1;},clearInterval(){}});
 vm.runInContext(code,ctx);
 return {ctx,sent,changes,queries,route,reads:()=>reads,observers:()=>observer,scan:()=>scanTimer?.(),deny:()=>allowedNow=false};
}
test("aucune lecture si non autorisé",async()=>{const f=fixture({opt:false});await tick();assert.equal(f.reads(),0);assert.equal(f.observers(),0);});
test("permission refusée avant lecture",async()=>{const f=fixture({allowed:false});await tick();assert.equal(f.reads(),0);assert.equal(f.observers(),0);});
test("déduplication et aucun texte transmis",async()=>{const f=fixture();await tick();const a=f.sent.filter(m=>m.type==="BAW_STATE");assert.equal(a.length,1);assert.deepEqual(Array.from(a[0].roles),["A07","A10"]);assert.equal(Object.hasOwn(a[0],"text"),false);f.scan();await tick();assert.equal(f.sent.filter(m=>m.type==="BAW_STATE").length,1);});
test("navigation arrête sans nouvelle lecture",async()=>{const f=fixture();await tick();f.ctx.location.pathname="/c/autre";f.scan();await tick();assert.equal(f.reads(),1);assert.equal(f.observers(),0);});
test("révocation de route arrête",async()=>{const f=fixture();await tick();for(const fn of f.changes)fn({routes:{newValue:[{...f.route,listener:false}]}},"local");assert.equal(f.observers(),0);f.scan();await tick();assert.equal(f.reads(),1);});
test("permission révoquée avant scan suivant",async()=>{const f=fixture();await tick();f.deny();f.scan();await tick();assert.equal(f.reads(),1);assert.equal(f.observers(),0);});
test("injection répétée sans deuxième observateur",async()=>{const f=fixture();await tick();vm.runInContext(code,f.ctx);await tick();assert.equal(f.observers(),1);});

test("refus interne diagnostiquable sans lire le DOM",async()=>{const f=fixture({allowed:false});await tick();const q=[...f.queries][0];assert.equal((await q({type:"BAW_STATUS"})).code,"CHECK_DENIED");assert.equal(f.reads(),0);});
