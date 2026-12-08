import test from "node:test";import assert from "node:assert/strict";
import {setSignalBadges} from "../extension/signal-badges.mjs";
import {scanIssuedSignals} from "../extension/signal-scan.mjs";
import {formatSignal} from "../extension/protocol.mjs";
const url="https://chatgpt.com/c/expected",id="00000000-0000-4000-8000-000000000001";
const marker=formatSignal({bridgeId:id,projectId:id,conversationId:id,eventId:id,type:"TX",destination:"A03"});
function fixture(){
 const callbacks=new Set(),nodes=[];
 class Node{
 constructor(text="",excluded=false){this.textContent=text;this.innerText=text;this.excluded=excluded;this.children=[];this.isConnected=true;this.value="";this.priority="";this.style={cssText:"",getPropertyValue:()=>this.value,getPropertyPriority:()=>this.priority,setProperty:(k,v,p)=>{this.value=v;this.priority=p||""},removeProperty:()=>{this.value="";this.priority=""}}}
 addEventListener(type,fn){this.events??={};this.events[type]=fn;}getClientRects(){return this.value==="none"?[]:[{}]}
 closest(){return this.excluded?{}:null}
 querySelector(){return null}
 after(b){this.nextElementSibling=b}
 append(...a){this.children.push(...a)}
 remove(){this.isConnected=false}
 }
 const root={getClientRects:()=>[{}],querySelectorAll:()=>nodes};
 globalThis.location={origin:"https://chatgpt.com",pathname:"/c/expected"};
 globalThis.document={querySelectorAll:()=>[root],createElement:()=>new Node()};
 globalThis.browser={storage:{onChanged:{addListener:x=>callbacks.add(x),removeListener:x=>callbacks.delete(x)}}};
 return {nodes,Node,callbacks,cleanup(){globalThis.__bjbCompactV1?.restore();delete globalThis.location;delete globalThis.document;delete globalThis.browser;}};
}
test("compact preserves original marker, uses native details, scanner still finds it and restore returns display",()=>{const f=fixture();try{const n=new f.Node(marker);f.nodes.push(n);assert.deepEqual(setSignalBadges(url,[marker],"compact"),{status:"ok",count:1});assert.equal(n.textContent,marker);assert.equal(n.value,"none");assert.match(n.nextElementSibling.children[0].textContent,/A03.*non vérifié/);assert.match(n.nextElementSibling.children[2].textContent,/END:BJB\/1/);assert.deepEqual(scanIssuedSignals(url,[marker]),{status:"ok",matches:[marker]});assert.deepEqual(setSignalBadges(url,[],"restore"),{status:"ok",count:0});assert.equal(n.value,"");assert.equal(n.nextElementSibling.isConnected,false);}finally{f.cleanup();}});
test("no hiding user block, unissued marker, surrounding prose or malformed marker",()=>{const f=fixture();try{const malformed=marker.replace("⇄","↻");f.nodes.push(new f.Node(marker,true),new f.Node("before "+marker),new f.Node(marker.replace("A03","A04")),new f.Node(malformed));assert.deepEqual(setSignalBadges(url,[marker,malformed],"compact"),{status:"ok",count:0});assert.ok(f.nodes.every(n=>n.value===""));}finally{f.cleanup();}});
test("repeated compact is idempotent and restores original display priority",()=>{const f=fixture();try{const n=new f.Node(marker);n.style.setProperty("display","block","important");f.nodes.push(n);setSignalBadges(url,[marker],"compact");const old=n.nextElementSibling;assert.equal(setSignalBadges(url,[marker],"compact").count,1);assert.equal(old.isConnected,false);setSignalBadges(url,[],"restore");assert.equal(n.value,"block");assert.equal(n.priority,"important");}finally{f.cleanup();}});
test("route or registry change restores, and wrong URL refuses before reading DOM",()=>{const f=fixture();try{const n=new f.Node(marker);f.nodes.push(n);setSignalBadges(url,[marker],"compact");for(const cb of f.callbacks)cb({routes:{}},"local");assert.equal(n.value,"");assert.equal(f.callbacks.size,0);setSignalBadges(url,[marker],"compact");globalThis.location.pathname="/c/different";assert.deepEqual(globalThis.__bjbCompactV1.matches(),[]);assert.equal(n.value,"");assert.deepEqual(setSignalBadges(url,[marker],"compact"),{status:"wrong-conversation",count:0});}finally{f.cleanup();}});
test("changed node is restored instead of hiding new chat text",()=>{const f=fixture();try{const n=new f.Node(marker);f.nodes.push(n);setSignalBadges(url,[marker],"compact");n.textContent="new response";assert.deepEqual(globalThis.__bjbCompactV1.matches(),[]);assert.equal(n.value,"");assert.equal(n.textContent,"new response");}finally{f.cleanup();}});

test("badge navigation ignores scripted click and uses trusted click only",async()=>{const f=fixture();try{const n=new f.Node(marker),calls=[];f.nodes.push(n);globalThis.browser.runtime={sendMessage:async m=>{calls.push(m);return {code:"OPENED"}}};setSignalBadges(url,[marker],"compact");const button=n.nextElementSibling.children[3];assert.match(button.textContent,/A03/);await button.events.click({isTrusted:false});assert.equal(calls.length,0);await button.events.click({isTrusted:true,stopPropagation(){},preventDefault(){}});assert.equal(calls.length,1);assert.equal(calls[0].action,"agent");assert.equal(calls[0].marker,marker);}finally{f.cleanup();}});
