import {replyFixture} from "./fixtures/quest-dom.mjs";
import {message,chatDocument} from "./fixtures/quest-dom.mjs";
import test from "node:test";import assert from "node:assert/strict";
import {buildPrompt,estimateVisibleTokens,parseOpportunity,isChatRoot,isChatThread,summarizeSession,fillComposer,inspectChat,normalizeDraft} from "../extension/quest-core.mjs";
test("prompt contextualisé, aucun secret ni hypothèse de compte",()=>{const p=buildPrompt("Une idée",{os:"linux"});assert.match(p,/système linux/);assert.match(p,/AI-GUIDE.md/);assert.match(p,/non vérifiés/);assert.doesNotMatch(buildPrompt("x",{os:"<secret>"}),/<secret>/);assert.throws(()=>buildPrompt(" "));assert.throws(()=>buildPrompt("x".repeat(4001)));});
test("opportunités non exécutables et non ambiguës",()=>{assert.equal(parseOpportunity("BJB-Q0: EXPORT"),"EXPORT");assert.equal(parseOpportunity("BJB-Q0: PROJET\nBJB-Q0: EXPORT"),null);assert.equal(parseOpportunity("exemple BJB-Q0: PROJET"),null);});
test("garde stricte des URL et inconnues",()=>{assert.equal(isChatRoot("https://chatgpt.com/"),true);assert.equal(isChatRoot("https://chatgpt.com/?q=x"),false);assert.equal(isChatRoot("https://chatgpt.com.evil.example/"),false);assert.equal(isChatThread("https://chatgpt.com/c/123-abc"),true);assert.equal(isChatThread("https://chatgpt.com/g/other"),false);assert.equal(estimateVisibleTokens("12345"),2);assert.equal(summarizeSession({}).costEUR,null);assert.equal(summarizeSession({}).remoteTokensActual,null);});
test("injection refusée hors racine avant accès DOM",()=>{globalThis.location={origin:"https://chatgpt.com",pathname:"/c/other",search:"",hash:""};try{assert.deepEqual(fillComposer("test"),{code:"wrong-page"});}finally{delete globalThis.location}});
test("observation refusée hors domaine",()=>{globalThis.location={origin:"https://example.com",pathname:"/"};try{assert.deepEqual(inspectChat("test"),{code:"wrong-page"});}finally{delete globalThis.location}});
test("observation ne restitue pas de texte brut sauf capture explicite",()=>{const user=message("test",1),reply=message("Bonjour\nBJB-Q0: EXPORT",2,"BJB-Q0: EXPORT");globalThis.location={origin:"https://chatgpt.com",pathname:"/c/test"};globalThis.document=chatDocument([user],[reply]);globalThis.NodeFilter={SHOW_TEXT:4};try{const r=inspectChat("test",true,false);assert.equal(r.code,"reply");assert.equal(r.opportunity,"EXPORT");assert.equal(r.cadrage,undefined);assert.equal(inspectChat("autre").code,"unmatched");assert.equal(inspectChat("test",false,true).cadrage,reply.innerText);}finally{delete globalThis.location;delete globalThis.document;delete globalThis.NodeFilter}});

test("draft normalization preserves idea and excludes arbitrary fields",()=>{const d=normalizeDraft({idea:"Une idée",prepared:true,metrics:false,started:123,tabId:42,token:"secret"});assert.equal(d.idea,"Une idée");assert.equal(d.prepared,true);assert.equal(d.started,null);assert.equal(d.tabId,42);assert.equal(d.token,undefined);});

test("injected observation refuses a route changed after the tab lookup", () => {
 globalThis.location={origin:"https://chatgpt.com",pathname:"/c/changed"};
 try {
  assert.deepEqual(inspectChat("test",false,false,"",false,true,"","/c/expected"),{code:"wrong-page"});
 } finally {
  delete globalThis.location;
 }
});

test("pre-association observation detects a reply without interpreting its signal", () => {
 globalThis.location={origin:"https://chatgpt.com",pathname:"/c/test"};
 globalThis.document=chatDocument([message("test",1)],[message("BJB-Q0: EXPORT",2,"BJB-Q0: EXPORT")]);
 globalThis.NodeFilter={SHOW_TEXT:4};
 try {
  const result=inspectChat("test",false,false,"",false,false,"","/c/test",false);
  assert.equal(result.code,"reply");
  assert.equal(result.opportunity,null);
  assert.equal(result.capitaliserProposalTurn,0);
 } finally {
  delete globalThis.location;
  delete globalThis.document;
  delete globalThis.NodeFilter;
 }
});

test("only one standalone terminal assistant signal is accepted",()=>{
 const user={innerText:"test",getClientRects:()=>[{}],compareDocumentPosition:()=>4};
 let reply;
 globalThis.location={origin:"https://chatgpt.com",pathname:"/c/test"};
 globalThis.NodeFilter={SHOW_TEXT:4};
 globalThis.document={
  querySelector:()=>null,
  querySelectorAll:selector=>selector.includes('"user"')?[user]:[reply],
  createTreeWalker:element=>element.walker()
 };
 try{
  for(const [text,tag,expected] of [
   ["Cadre\nBJB-Q0: EXPORT","p","EXPORT"],
   ["BJB-Q0: EXPORT\nTexte suivant","p",null],
   ["BJB-Q0: EXPORT\nBJB-Q0: PROJET","p",null],
   ["BJB-Q0: EXPORT","blockquote",null],
   ["BJB-Q0: EXPORT","code",null]
  ]){
   reply=replyFixture(text,0,tag);
   assert.equal(inspectChat("test").opportunity,expected);
  }
 }finally{delete globalThis.location;delete globalThis.document;delete globalThis.NodeFilter;}
});
