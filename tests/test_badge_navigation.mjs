import test from "node:test";import assert from "node:assert/strict";import {navigateBadge} from "../extension/badge-navigation.mjs";import {issueSignal} from "../extension/protocol.mjs";
const url="https://chatgpt.com/c/source",target="https://chatgpt.com/c/target",runtimeId="test-extension";let n=0;const id=()=>"00000000-0000-4000-8000-"+String(++n).padStart(12,"0");
function fixture({type="TX",destination="A03",existing=false,targetProject="demo",targetUrl=target,routeChange=false,privateTab=false}={}){
 const x=issueSignal({},{project:"demo",role:"A00",url},""+type,destination,id),calls=[];
 const source={id:1,url,incognito:privateTab},dest={id:2,url:target,windowId:5},sender={id:runtimeId,tab:source,url,frameId:0};
 const routes=[x.route,{project:targetProject,role:"A03",url:targetUrl}];let gets=0;
 const api={runtime:{id:runtimeId},storage:{local:{get:async()=>({routes,bjbState:x.state})}},tabs:{get:async i=>i===2?dest:{...source,url:routeChange&&++gets>1?"https://chatgpt.com/c/other":url},query:async()=>existing?[dest]:[],update:async(i,v)=>calls.push(["update",i,v]),create:async v=>calls.push(["create",v])},windows:{update:async(i,v)=>calls.push(["window",i,v])}};
 const msg={type:"BAW_BJB_NAVIGATE",url,marker:x.marker,action:"agent"};
 return {api,msg,sender,calls,routes,run:()=>navigateBadge(api,msg,sender)};
}
test("registered destination opens only local same-project URL",async()=>{const f=fixture();f.msg.targetUrl="https://evil.example/";assert.deepEqual(await f.run(),{code:"OPENED"});assert.deepEqual(f.calls,[["create",{url:target}]]);});
test("existing recipient tab is focused rather than duplicated",async()=>{const f=fixture({existing:true});assert.deepEqual(await f.run(),{code:"FOCUSED"});assert.deepEqual(f.calls,[["update",2,{active:true}],["window",5,{focused:true}]]);});
test("cross-project, missing or unsafe target refuses",async()=>{for(const opts of [{targetProject:"other"},{targetUrl:"https://evil.example/c/target"}]){const f=fixture(opts);assert.notEqual((await f.run()).code,"OPENED");assert.deepEqual(f.calls,[]);}});
test("unissued marker, foreign extension, iframe, private tab and changed source refuse",async()=>{for(const kind of ["unissued","foreign","frame","private","changed"]){const f=fixture({privateTab:kind==="private",routeChange:kind==="changed"});if(kind==="unissued")f.msg.marker=f.msg.marker.replace("A03","A04");if(kind==="foreign")f.sender.id="foreign";if(kind==="frame")f.sender.frameId=1;assert.deepEqual(await f.run(),{code:"DENIED"});assert.deepEqual(f.calls,[]);}});
test("journal navigation uses local profile, not caller URL; non-TX cannot navigate agent",async()=>{const f=fixture({type:"JR",destination:"GIT"});assert.deepEqual(await f.run(),{code:"DENIED"});f.msg.action="journal";f.msg.targetUrl="https://evil.example/";assert.deepEqual(await f.run(),{code:"OPENED"});assert.deepEqual(f.calls,[["create",{url:"https://github.com/brokenarmsworkshop/baw-journal-bridge/blob/main/journal/README.md"}]]);});
