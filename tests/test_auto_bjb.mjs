import test from "node:test";import assert from "node:assert/strict";import vm from "node:vm";import fs from "node:fs";import {execFileSync} from "node:child_process";import {issueSignal} from "../extension/protocol.mjs";
const code=fs.readFileSync(new URL("../extension/auto-bjb.js",import.meta.url),"utf8"),url="https://chatgpt.com/c/abc",tick=()=>new Promise(r=>setImmediate(r));
let n=0;const id=()=>"00000000-0000-4000-8000-"+String(++n).padStart(12,"0");
function fixture({opt=true,allowed=true,hasMarker=true,path="/c/abc"}={}){
 const init=issueSignal({},{url,role:"A00",project:"demo",bjbAuto:opt},"TX","A03",id);let route=init.route,state=init.state,reads=0,observers=0,permission=allowed;
 const marker=init.marker,changes=new Set(),queries=new Set(),timers=new Map(),sent=[];let serial=0;
 class Node{constructor(text="",excluded=false){this.textContent=text;this.innerText=text;this.excluded=excluded;this.children=[];this.isConnected=true;this.value="";this.priority="";this.style={cssText:"",getPropertyValue:()=>this.value,getPropertyPriority:()=>this.priority,setProperty:(k,v,p)=>{this.value=v;this.priority=p||""},removeProperty:()=>{this.value="";this.priority=""}}}addEventListener(type,fn){this.events??={};this.events[type]=fn;}getClientRects(){return this.value==="none"?[]:[{}]}closest(){return this.excluded?{}:null}querySelector(){return null}after(b){this.nextElementSibling=b}append(...a){this.children.push(...a)}remove(){this.isConnected=false}}
 const node=new Node(marker),user=new Node(marker,true),nodes=hasMarker?[node,user]:[],root={getClientRects:()=>[{}],querySelectorAll:()=>nodes};
 const ev=s=>({addListener:f=>s.add(f),removeListener:f=>s.delete(f)});
 const ctx=vm.createContext({location:{origin:"https://chatgpt.com",pathname:path},document:{body:{},querySelectorAll:()=>{reads++;return [root]},createElement:()=>new Node()},browser:{storage:{local:{get:async()=>({routes:[route],bjbState:state})},onChanged:ev(changes)},runtime:{onMessage:ev(queries),sendMessage:async m=>{sent.push(m);return permission}}},
 MutationObserver:class{observe(){observers++}disconnect(){observers--}},setTimeout:()=>++serial,clearTimeout(){},setInterval:(fn,delay)=>{timers.set(++serial,{fn,delay});return serial},clearInterval:k=>timers.delete(k)});
 vm.runInContext(code,ctx);
 return {ctx,node,user,nodes,marker,sent,reads:()=>reads,observers:()=>observers,scan:()=>[...timers.values()].find(x=>x.delay===3000)?.fn(),deny:()=>permission=false,status:async()=>{for(const q of queries){const r=await q({type:"BAW_BJB_STATUS"});if(r)return JSON.parse(JSON.stringify(r));}},revoke:()=>{route={...route,bjbAuto:false};for(const fn of [...changes])fn({routes:{newValue:[route]}},"local");},dispose:()=>ctx.__bjbAutoV1?.dispose()};
}
test("bundle matches source",()=>{execFileSync(process.execPath,[new URL("../scripts/build-bjb.mjs",import.meta.url).pathname,"--check"]);});
test("BJB auto does not read DOM absent separate consent",async()=>{const f=fixture({opt:false});await tick();assert.equal(f.reads(),0);assert.equal(f.observers(),0);f.dispose();});
test("BJB permission checked before reading",async()=>{const f=fixture({allowed:false});await tick();assert.equal(f.reads(),0);assert.equal((await f.status()).code,"BJB_AUTO_DENIED");f.dispose();});
test("automatic recognition, compact, no user compaction, no raw text in status, repeat preserves badge",async()=>{const f=fixture();await tick();assert.equal(f.node.value,"none");assert.equal(f.user.value,"");const s=await f.status();assert.deepEqual(s,{code:"BJB_AUTO_READY",count:1,compact:1,events:[{type:"TX",destination:"A03"}]});assert.ok(!JSON.stringify(s).includes(f.marker));const badge=f.node.nextElementSibling;f.scan();await tick();assert.equal(f.node.nextElementSibling,badge);assert.equal(f.observers(),1);vm.runInContext(code,f.ctx);await tick();assert.equal(f.observers(),1);f.dispose();assert.equal(f.node.value,"");});
test("new response after initial empty conversation is automatically compacted",async()=>{const f=fixture({hasMarker:false});await tick();assert.equal((await f.status()).count,0);f.nodes.push(f.node);f.scan();await tick();assert.equal((await f.status()).count,1);assert.equal(f.node.value,"none");f.dispose();});
test("route revocation restores display immediately",async()=>{const f=fixture();await tick();f.revoke();assert.equal(f.node.value,"");assert.equal(f.observers(),0);assert.equal((await f.status()).code,"BJB_AUTO_OFF");f.dispose();});
test("permission revocation and route navigation restore without further DOM reads",async()=>{for(const mode of ["permission","navigation"]){const f=fixture();await tick();const before=f.reads();if(mode==="permission")f.deny();else f.ctx.location.pathname="/c/other";f.scan();await tick();assert.equal(f.node.value,"");assert.equal(f.reads(),before);assert.equal(f.observers(),0);f.dispose();}});

test("an opted-in historical dialogue is recognised at its project alias",async()=>{
 const f=fixture({path:"/g/fixture-project/c/abc"});
 await tick();
 assert.equal((await f.status()).count,1);
 assert.equal(f.sent[0].url,"https://chatgpt.com/g/fixture-project/c/abc");
 f.dispose();
});
