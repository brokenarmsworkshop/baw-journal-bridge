import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
const read=p=>fs.readFileSync(new URL("../extension/"+p,import.meta.url),"utf8");
test("all quest controls are unique and present",()=>{const html=read("quest.html"),js=read("quest.mjs");const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);for(const [,id] of js.matchAll(/\$\("([^"]+)"\)/g))assert.equal(ids.filter(x=>x===id).length,1,id);for(const [,id] of js.matchAll(/show\("([^"]+)"/g))assert.equal(ids.filter(x=>x===id).length,1,id);});
test("point zero has a single visible action and explicit preview",()=>{const h=read("quest.html");assert.match(h,/id="idea-panel"/);for(const id of ["preview-panel","env-panel","progress-panel","metrics-panel"])assert.match(h,new RegExp('id="'+id+'"[^>]*hidden'));assert.match(h,/id="preview"[^>]+readonly/);assert.match(h,/id="metrics"/);assert.match(h,/id="motion"/);assert.match(read("quest.css"),/prefers-reduced-motion/);});
test("legacy workspace accessible and no extra host permissions",()=>{const m=JSON.parse(read("manifest.json"));assert.equal(m.sidebar_action.default_panel,"quest.html");assert.deepEqual(m.optional_host_permissions,["https://chatgpt.com/*","https://api.github.com/*"]);assert.match(read("quest.html"),/href="popup.html"/);assert.doesNotMatch(read("quest.html"),/class="settings"/);assert.match(read("popup.html"),/quest.html\?start=1/);});

test("progressive panels and companion controls",()=>{const h=read("quest.html");for(const id of ["journal-panel","new-jump","resume-observe"])assert.match(h,new RegExp('id="'+id+'"[^>]*hidden'));assert.match(h,/id="sparkle-mode"/);assert.match(h,/id="keywords"/);assert.match(h,/id="journal-export"/);});

test("living quest controls",()=>{const h=read("quest.html");assert.match(h,/<button[^>]+id="spark-knock"/);for(const id of ["active-quest","quest-nav","library-panel","quest-archive"])assert.match(h,new RegExp('id="'+id+'"[^>]*hidden'));assert.match(read("quest.css"),/position:sticky/);});

test("listener, its diagnosis and environment are separate",()=>{const h=read("quest.html");assert.match(h,/<img class="quest-brand-logo sparkie-brand" src="icons\/sparkie-blue\.png"/);const l=h.slice(h.indexOf('id="listener-panel"'),h.indexOf('id="env-panel"'));assert.match(l,/id="diagnostic-fold"/);assert.match(l,/id="listener-detail"/);assert.match(l,/id="launch-diagnostic"/);assert.match(l,/id="check-now"/);assert.doesNotMatch(l,/id="environment"/);assert.match(h,/id="listener-shortcut"/);assert.match(read("quest.css"),/object-fit:contain/)});

test("startup brand offers an optional explanation and one visible entry point",()=>{
 const h=read("quest.html");
 assert.match(h,/<details id="bridge-about"><summary[^>]*>.*Qu’est-ce que le Bridge/);
 assert.match(h,/<details id="idea-fold"><summary[^>]*>.*Commencer par mon idée/);
 for(const id of ["dialogue-nav","listener-panel","sparkie-open","support-fold","reading-metrics","active-quest"]){
  assert.match(h,new RegExp('id="'+id+'"[^>]*hidden'));
 }
});
