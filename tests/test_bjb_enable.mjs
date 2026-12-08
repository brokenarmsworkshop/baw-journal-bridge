import test from "node:test";import assert from "node:assert/strict";import {enableBjb} from "../extension/bjb-enable.mjs";
const url="https://chatgpt.com/c/abc";
function fixture({grant=true,injectFail=false,changed=false,permissionError=false}={}){
 const tab={id:1,url},route={url,role:"A00",project:"demo",conversationId:"fake"},calls=[],logs=[];let routes=[route],inGesture=true;
 const api={permissions:{request:()=>{calls.push("request");assert.equal(inGesture,true,"request lost user gesture");if(permissionError)throw Error("browser permission error");return Promise.resolve(grant)}},tabs:{query:async()=>{calls.push("query");return [{...tab,url:changed?"https://chatgpt.com/c/other":url}]}},storage:{local:{get:async()=>({routes}),set:async x=>{calls.push("set");routes=x.routes}}},scripting:{executeScript:async()=>{calls.push("inject");if(injectFail)throw Error("inject")}}};
 const run=()=>{const promise=enableBjb({api,tab,route,log:x=>logs.push(x)});inGesture=false;return promise};
 return {run,calls,logs,routes:()=>routes};
}
test("permission request occurs synchronously within click before any awaited context lookup",async()=>{const f=fixture();const p=f.run();assert.deepEqual(f.calls,["request"]);await p;assert.deepEqual(f.calls,["request","query","set","inject"]);assert.equal(f.routes()[0].bjbAuto,true);});
test("permission denied or throws, no storage write or injection",async()=>{for(const opts of [{grant:false},{permissionError:true}]){const f=fixture(opts);await assert.rejects(f.run());assert.deepEqual(f.calls,["request"]);assert.ok(f.logs.some(x=>x.includes("PERMISSION")&&x.endsWith("FAILED")));}});
test("tab change after permission stops activation",async()=>{const f=fixture({changed:true});await assert.rejects(f.run(),/modifiée/);assert.deepEqual(f.calls,["request","query"]);assert.ok(f.logs.includes("BJB_ENABLE_CONTEXT_CHANGED_FAILED"));});
test("injection failure rolls back only same association",async()=>{const f=fixture({injectFail:true});await assert.rejects(f.run(),/Injection/);assert.equal(f.routes()[0].bjbAuto,false);assert.ok(f.logs.includes("BJB_ENABLE_INJECTION_FAILED"));});
