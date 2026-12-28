import test from "node:test";import assert from "node:assert/strict";import {conversationUrl,registerRoute,identifyRoute,findRoute,detectHandoffs} from "../extension/routing.mjs";
const url="https://chatgpt.com/g/g-example/c/abc-123";
test("URL normalisée",()=>assert.equal(conversationUrl(url+"?foo=1#x"),url));
test("domaines et routes refusés",()=>{for(const x of ["https://evil.com/c/abc","https://chatgpt.com.evil.com/c/a","https://chatgpt.com/","file:///c/a"])assert.equal(conversationUrl(x),null)});
test("association et reconnaissance",()=>{const r=registerRoute([],"demo","a07",url);assert.equal(identifyRoute(r,url).role,"A07");assert.equal(findRoute(r,"other","A07"),null)});
test("remplacement association",()=>{let r=registerRoute([],"demo","A07",url);r=registerRoute(r,"demo","A10",url);assert.equal(r.length,1);assert.equal(r[0].role,"A10")});
test("transmission explicite",()=>assert.deepEqual(detectHandoffs("Texte\n**Transmission à l’agent A07**\nTransmission vers A10\nTransmission à agent A07"),["A07","A10"]));
test("mention non explicite ignorée",()=>assert.deepEqual(detectHandoffs("Je pense à A07. Pas de transmission à A10."),[]));

test("safe association never replaces A00 with A03 or loses identity",async()=>{
 const {registerRouteSafely}=await import("../extension/routing.mjs");
 const routes=[{project:"demo",role:"A00",url:"https://chatgpt.com/c/first",conversationId:"identity",bjbAuto:true}];
 assert.throws(()=>registerRouteSafely(routes,"demo","A03",routes[0].url));
 assert.throws(()=>registerRouteSafely(routes,"demo","A00","https://chatgpt.com/c/second"));
 assert.equal(registerRouteSafely(routes,"demo","A00",routes[0].url),routes);
 assert.deepEqual(registerRouteSafely(routes,"demo","A03","https://chatgpt.com/c/second")[0],routes[0]);
});

test("historical identity recognises aliases, preserves the address and rejects collisions",async()=>{
 const {registerRouteSafely}=await import("../extension/routing.mjs");
 const confirmed="https://chatgpt.com/g/fixture-project/c/fixture-thread";
 const alias="https://chatgpt.com/c/fixture-thread";
 const routes=registerRouteSafely([],"demo","A00",confirmed);
 assert.equal(identifyRoute(routes,alias).url,confirmed);
 assert.equal(registerRouteSafely(routes,"demo","A00",alias),routes);
 assert.throws(()=>registerRouteSafely(routes,"demo","A03",alias));
 assert.equal(identifyRoute([...routes,{project:"demo",role:"A03",url:alias}],alias),null);
 assert.equal(conversationUrl("https://chatgpt.com/g/../c/fixture-thread"),null);
 assert.equal(conversationUrl("https://chatgpt.com/g/fixture-project/c/fixture-thread/extra"),null);
});
