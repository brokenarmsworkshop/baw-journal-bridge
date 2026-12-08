import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
test("fresh sidebar starts with Git and Settings closes back to Git; explicit account and repository selection",async()=>{
 const html=fs.readFileSync(new URL("../extension/popup.html",import.meta.url),"utf8");
 class Node{constructor(id=""){this.id=id;this.value="";this.dataset={};this.handlers={};this.attrs={};this.hidden=false;this.children=[];this.open=false;}addEventListener(e,fn){(this.handlers[e]??=[]).push(fn)}async fire(e){await Promise.all((this.handlers[e]||[]).map(f=>f({type:e})));}dispatchEvent(e){for(const f of this.handlers[e.type]||[])f(e);return true;}replaceChildren(...c){this.children=c;this.value=c[0]?.value??"";}add(o){this.children.push(o)}append(o){this.children.push(o)}setAttribute(k,v){this.attrs[k]=v}focus(){}scrollIntoView(){}}
 const nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Node(m[1])]));
 nodes["new-branch"].value="main";nodes["new-journal"].value="journal/README.md";nodes["new-pilot"].value="ROADMAP.md";nodes["new-rules"].value="AGENTS.md";nodes.role.value="A00";
 const local={},session={};const storage=data=>({async get(keys){return Object.fromEntries((Array.isArray(keys)?keys:[keys]).filter(k=>k in data).map(k=>[k,data[k]]))},async set(d){Object.assign(data,d)},async remove(keys){for(const k of keys)delete data[k]}});
 const old={document:globalThis.document,browser:globalThis.browser,Option:globalThis.Option,fetch:globalThis.fetch,setInterval:globalThis.setInterval};
 const event={addListener(){}};
 globalThis.Option=class{constructor(text,value){this.text=text;this.value=value}};
 globalThis.document={documentElement:{dataset:{}},getElementById:id=>nodes[id],createElement:()=>new Node(),querySelectorAll:()=>["appearance-group","surveillance-group","diagnostics-group","license-panel"].map(id=>nodes[id])};
 globalThis.browser={storage:{local:storage(local),session:storage(session),onChanged:event},tabs:{query:async()=>[{id:1,url:"https://chatgpt.com/",incognito:false}],onActivated:event,onUpdated:event},permissions:{contains:async()=>true,request:async()=>true}};
 globalThis.setInterval=()=>0;
 globalThis.fetch=async(u,o)=>({ok:true,text:async()=>"- A00: Pilotage",json:async()=>u.pathname==="/user"?{login:"example"}:u.pathname==="/user/repos"?[{full_name:"owner/project",default_branch:"main",private:true}]:{type:"file"}});
 try{
 await import("../extension/popup.mjs?runtime-test");await new Promise(r=>setImmediate(r));
 assert.equal(nodes["git-panel"].hidden,false);assert.equal(nodes["main-panel"].hidden,true);assert.equal(nodes["header-git"].dataset.attention,"true");
 await nodes["settings-view"].fire("click");assert.equal(nodes["settings-panel"].hidden,false);assert.equal(nodes["git-panel"].hidden,true);
 await nodes["settings-view"].fire("click");assert.equal(nodes["settings-panel"].hidden,true);assert.equal(nodes["git-panel"].hidden,false);
 nodes["git-token"].value="github_pat_"+"x".repeat(40);await nodes["git-connect"].fire("click");assert.equal(session.gitAccount.login,"example");assert.equal(local.gitToken,undefined);
 await nodes["git-list"].fire("click");assert.equal(nodes["git-repos"].children[1].value,"owner/project");
 nodes["git-repos"].value="owner/project";await nodes["git-choose-repo"].fire("click");assert.equal(nodes["new-repo"].value,"owner/project");
 await nodes["add-project"].fire("click");assert.equal(Object.values(local.profiles)[0].repo,"owner/project");assert.ok(local.selectedProject);
 await nodes["chat-confirm"].fire("click");assert.equal(session.chatSessionConfirmed,true);
 await nodes["git-next"].fire("click");assert.equal(nodes["manage-panel"].hidden,false);
 await nodes["git-disconnect"].fire("click");assert.equal(session.gitToken,undefined);assert.ok(local.selectedProject);
 }finally{for(const [k,v] of Object.entries(old)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}
});
