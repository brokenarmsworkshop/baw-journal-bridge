import test from "node:test";import assert from "node:assert/strict";import {ideaExcerpt,supportRoute,supportCandidate,supportProbeAccepted} from "../extension/tool-access.mjs";test("excerpt",()=>{assert.equal(ideaExcerpt(" A\n B "),"A B");assert.equal(ideaExcerpt("abcdefgh",5),"abcd…")});test("isolate support",()=>{const t={id:4,windowId:2,url:"https://chatgpt.com/c/abc"};assert.equal(supportCandidate(t,2,5,"/c/def"),t.url);assert.equal(supportCandidate(t,2,4,null),null);assert.equal(supportCandidate(t,2,5,"/c/abc"),null);assert.equal(supportCandidate(t,3,5,null),null);assert.equal(supportCandidate({...t,incognito:true},2,5,null),null);assert.equal(supportRoute("https://evil.example/c/abc"),null);assert.equal(supportProbeAccepted({code:"unmatched",users:1}),false);});
import {projectDestinations,supportConflict,findConversationTab,sameConversation,inspectSupportOpening} from "../extension/tool-access.mjs";
test("separate last association and pilot, no cross-project fallback",()=>{
 const a="https://chatgpt.com/c/a",b="https://chatgpt.com/c/b",s="https://chatgpt.com/c/s";
 const routes=[{project:"p",role:"A00",url:a},{project:"q",role:"A00",url:s},{project:"p",role:"A03",url:b},{project:"p",role:"A02",url:s}];
 assert.deepEqual(projectDestinations(routes,"p",s),{last:b,pilot:a});
 assert.deepEqual(projectDestinations(routes,"unknown",s),{last:null,pilot:null});
 assert.equal(supportConflict(s,"/c/a",routes),true);
 assert.equal(supportConflict(a,"/c/a",[]),true);
 assert.equal(sameConversation(a,"https://chatgpt.com/g/group/c/a"),true);
});
test("focus exact conversation in current normal window",()=>{
 const url="https://chatgpt.com/c/a",tabs=[{id:1,windowId:1,url,incognito:true},{id:2,windowId:2,url},{id:3,windowId:1,url:"https://chatgpt.com/c/b"},{id:4,windowId:1,url}];
 assert.equal(findConversationTab(tabs,1,url).id,4);
 assert.equal(findConversationTab(tabs,3,url),null);
});
test("support initial prompt independent of assistant response",()=>{
 const oldLocation=globalThis.location,oldDocument=globalThis.document;
 try{globalThis.location={origin:"https://chatgpt.com",pathname:"/c/a"};const el={innerText:"generic prompt",getClientRects:()=>[1],contains:()=>false};globalThis.document={querySelectorAll:s=>s==='[data-message-author-role="user"]'?[el]:[]};assert.equal(inspectSupportOpening("generic prompt"),true);assert.equal(inspectSupportOpening("other"),false);globalThis.location.pathname="/";assert.equal(inspectSupportOpening("generic prompt"),false);}finally{globalThis.location=oldLocation;globalThis.document=oldDocument;}
});

import {cleanDialogueTitle,suggestDialogueTitle} from "../extension/tool-access.mjs";
test("local title suggestion and bounded edits",()=>{
 assert.equal(suggestDialogueTitle("Je souhaite créer un atelier partagé dans mon quartier."),"Atelier partagé");
 assert.equal(suggestDialogueTitle("Un jardin collectif"),"Jardin collectif");
 assert.equal(suggestDialogueTitle(""),"");
 assert.equal(cleanDialogueTitle("  Mon\n titre  "),"Mon titre");
 assert.equal(cleanDialogueTitle("x".repeat(100)).length,80);
});
