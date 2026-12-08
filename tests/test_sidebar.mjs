import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";import {scanLastAssistant,probeStructure,probeSelection} from "../extension/scan.mjs";
const read=n=>fs.readFileSync(new URL("../extension/"+n,import.meta.url),"utf8");
test("native sidebar manifest, no popup",()=>{const m=JSON.parse(read("manifest.json"));assert.equal(m.sidebar_action.default_panel,"popup.html");assert.equal(m.action.default_popup,undefined);assert.equal(m.sidebar_action.open_at_install,false);assert.equal(m.version,"0.6.9");});
test("all sidebar controls exist exactly once",()=>{const html=read("popup.html"),js=read("popup.mjs");for(const [,id] of js.matchAll(/\$\("([^"]+)"\)/g)){assert.equal([...html.matchAll(new RegExp('id="'+id+'"',"g"))].length,1,id);}});
test("manual scan refuses a changed URL before DOM access",()=>{globalThis.location={origin:"https://chatgpt.com",pathname:"/c/other"};try{assert.deepEqual(scanLastAssistant("https://chatgpt.com/c/expected"),{status:"wrong-conversation",roles:[]});}finally{delete globalThis.location;}});

test("manual detection explicit assistant marker",()=>{globalThis.location={origin:"https://chatgpt.com",pathname:"/c/expected"};globalThis.document={querySelectorAll:s=>{assert.match(s,/data-turn/);return [{innerText:"Transmission à A03"}];}};try{assert.deepEqual(scanLastAssistant("https://chatgpt.com/c/expected"),{status:"ok",roles:["A03"]});}finally{delete globalThis.location;delete globalThis.document;}});

test("probe returns fixed counts only and rejects another URL",()=>{globalThis.location={origin:"https://chatgpt.com",pathname:"/c/expected"};globalThis.document={querySelectorAll:s=>s==="*"?[{shadowRoot:{}},{}]:new Array(2)};try{const p=probeStructure("https://chatgpt.com/c/expected");assert.equal(p.status,"ok");assert.equal(p.counts.ROLE_ASSISTANT,2);assert.equal(p.counts.OPEN_SHADOW_ROOTS,1);assert.deepEqual(probeStructure("https://chatgpt.com/c/other"),{status:"wrong-conversation"});assert.ok(Object.values(p.counts).every(Number.isInteger));}finally{delete globalThis.location;delete globalThis.document;}});

test("selection diagnostic never returns chosen text or arbitrary attributes",()=>{const el={tagName:"DIV",children:[],parentElement:null,hasAttribute:a=>a==="data-testid",getAttribute:a=>a==="data-testid"?"conversation-turn-123-secret":"message secret"};globalThis.location={origin:"https://chatgpt.com",pathname:"/c/expected"};globalThis.document={getSelection:()=>({isCollapsed:false,anchorNode:{nodeType:3,parentElement:el},toString:()=>{throw Error("must not read")}})};try{const p=probeSelection("https://chatgpt.com/c/expected");assert.equal(p.status,"ok");assert.ok(p.levels[0].tokens.includes("DATA_TESTID_TURN"));assert.doesNotMatch(JSON.stringify(p),/123|secret/);}finally{delete globalThis.location;delete globalThis.document;}});

test("selected ancestry emits structural class and classified controls but not arbitrary values",()=>{const el={tagName:"DIV",children:[],parentElement:null,hasAttribute:()=>false,getAttribute:a=>a==="class"?"prose-sm group/assistant random-secret-123":"",querySelectorAll:()=>[{getAttribute:a=>a==="aria-label"?"Good response":null}]};globalThis.location={origin:"https://chatgpt.com",pathname:"/c/expected"};globalThis.document={getSelection:()=>({isCollapsed:false,anchorNode:{nodeType:1,...el}})};try{const p=probeSelection("https://chatgpt.com/c/expected");assert.ok(p.levels[0].tokens.includes("EXACT_PROSE_DASH_SM"));assert.ok(p.levels[0].tokens.includes("EXACT_GROUP_SLASH_ASSISTANT"));assert.ok(p.levels[0].tokens.includes("CONTROL_GOOD_1"));assert.doesNotMatch(JSON.stringify(p),/secret|123/);}finally{delete globalThis.location;delete globalThis.document;}});

test("thread compatibility excludes user prose and older responses",()=>{
 const user={compareDocumentPosition:el=>el.after?4:2,contains:el=>el.user===true};
 const make=(after,user,text)=>({after,user,innerText:text,getAttribute:()=>"chat-prose_v2",closest:()=>user?{}:null,querySelector:()=>null,contains:()=>false});
 const old=make(false,false,"Transmission à A99"),own=make(true,true,"Transmission à A98"),newer=make(true,false,"Transmission à A03");
 const root={querySelectorAll:s=>s.includes("group/user-message")?[user]:[old,own,newer]};
 globalThis.location={origin:"https://chatgpt.com",pathname:"/c/expected"};globalThis.document={querySelectorAll:s=>s===".thread-scroll-container"?[root]:[]};
 try{assert.deepEqual(scanLastAssistant("https://chatgpt.com/c/expected"),{status:"ok",roles:["A03"],code:"DOM_OK_THREAD_PROSE"});}finally{delete globalThis.location;delete globalThis.document;}
});
test("thread layout without identified user group remains unavailable",()=>{
 const root={querySelectorAll:()=>[]};globalThis.location={origin:"https://chatgpt.com",pathname:"/c/expected"};globalThis.document={querySelectorAll:s=>s===".thread-scroll-container"?[root]:[]};
 try{assert.deepEqual(scanLastAssistant("https://chatgpt.com/c/expected"),{status:"unavailable",roles:[],code:"THREAD_R1_V1_U0_P0_Q0_S0_A0"});}finally{delete globalThis.location;delete globalThis.document;}
});

test("nested and hidden roots are handled without crossing independent threads",()=>{
 const user={compareDocumentPosition:()=>4,contains:()=>false};
 const reply={innerText:"Transmission à A02",getAttribute:()=>"chat-PROSE_v2",closest:()=>null,querySelector:()=>null,contains:()=>false};
 const root={querySelectorAll:s=>s.includes("group/user-message")?[user]:[reply],getClientRects:()=>[{}],contains:()=>false};
 const outer={...root,contains:r=>r===root};const hidden={...root,getClientRects:()=>[]};
 let roots=[outer,root,hidden];globalThis.location={origin:"https://chatgpt.com",pathname:"/c/expected"};globalThis.document={querySelectorAll:s=>s===".thread-scroll-container"?roots:[]};
 try{assert.deepEqual(scanLastAssistant("https://chatgpt.com/c/expected"),{status:"ok",roles:["A02"],code:"DOM_OK_THREAD_PROSE"});roots=[root,{...root}];assert.match(scanLastAssistant("https://chatgpt.com/c/expected").code,/_Q2_S0_A0$/);}finally{delete globalThis.location;delete globalThis.document;}
});

test("status header has three indicators, textual states and a local listener",()=>{const html=read("popup.html");for(const id of ["git","chat","db"]){assert.match(html,new RegExp('id="header-'+id+'"'));assert.match(html,new RegExp('id="header-'+id+'-state"'));}assert.match(html,/id="header-listener-state"/);assert.match(html,/Commencer ici/);assert.match(html,/Base de données/);});

test("workspace exposes project selection, creation and navigation",()=>{
 const html=read("popup.html");
 const workspace=html.match(/<main id="main-panel">([\s\S]*?)<\/main>/)[1];
 for(const id of ["project","journal","open-pilot","workspace-agents","start-git"]) assert.match(workspace,new RegExp('id="'+id+'"'));
 assert.match(html,/<div id="bridge-menu" class="panel">/);
 assert.match(html,/<section id="settings-panel" class="settings-menu" hidden/);
 assert.match(html,/<main id="ai-panel" hidden/);
});

test("configuration is reachable from Git and views remain distinct",()=>{
 const html=read("popup.html"),js=read("popup.mjs");
 const workspace=html.match(/<main id="main-panel">([\s\S]*?)<\/main>/)[1];
 assert.doesNotMatch(workspace,/id="project-config"/);assert.match(html,/<main id="git-panel" hidden>[\s\S]*?id="project-config"/);assert.match(html,/id="add-project"/);
 assert.match(html,/<main id="transmissions-panel" hidden>/);
 assert.match(js,/selectedProject/);
 assert.match(html,/id="license-panel"/);
 assert.match(read("popup.css"),/data-state=on\] svg/);
});

test("native sidebar title is not repeated in content",()=>{const html=read("popup.html");assert.doesNotMatch(html,/<h1>Journal Bridge<\/h1>/);assert.match(html,/class="version">0.6.9/);});

test("appearance follows Firefox by default and has explicit persistent overrides",()=>{
 const html=read("popup.html"),js=read("popup.mjs"),css=read("popup.css");
 assert.match(html,/<select id="theme-choice"><option value="auto">/);
 assert.match(html,/id="settings-view"[^>]*aria-expanded="false"/);
 assert.match(js,/dataset.theme=theme/);
 assert.match(js,/storage.local.set\(\{appearance:theme\}\)/);
 assert.match(css,/@media\(prefers-color-scheme:dark\)/);
 assert.match(css,/:root\[data-theme=light\]/);
 assert.match(css,/:root\[data-theme=dark\]/);
 assert.match(html,/<button id="header-git"[^>]*><svg viewBox="0 0 24 24"[^>]*stroke-width="2"/);
});

test("official BAW and attributed bridge marks are packaged locally",()=>{
 const html=read("popup.html"),m=JSON.parse(read("manifest.json"));
 assert.match(html,/src="icons\/baw-mark.png"/);
 assert.match(html,/src="icons\/bridge-mark.png"/);
 assert.doesNotMatch(html,/class="product-title">Journal Bridge/);
 for(const name of ["baw-mark.png","bridge-mark.png","bridge-toolbar.png"])assert.equal(fs.readFileSync(new URL("../extension/icons/"+name,import.meta.url)).subarray(1,4).toString(),"PNG");
 assert.equal(m.action.default_icon,"icons/bridge-toolbar.png");
 assert.match(html,/Surprizi/);assert.match(html,/CC BY-SA 4.0/);
});

test("official compact B! is available at narrow widths without changing the full mark",()=>{
 const html=read("popup.html"),css=read("popup.css");
 assert.match(html,/src="icons\/baw-compact.webp"/);
 assert.equal(fs.readFileSync(new URL("../extension/icons/baw-compact.webp",import.meta.url)).subarray(8,12).toString(),"WEBP");
 assert.match(css,/@media\(max-width:280px\)\{\.brand-top \.baw-logo\{display:none\}\.brand-top \.baw-compact\{display:block\}\}/);
 assert.match(css,/\.baw-compact img\{[^}]*clip-path:polygon/);
});

test("first run highlights Git and settings is a mutually exclusive retractable menu",()=>{
 const html=read("popup.html"),js=read("popup.mjs"),css=read("popup.css");
 assert.doesNotMatch(html.match(/<header class="brand">[\s\S]*?<\/header>/)[0],/product-title|brand-top|brand-controls/);
 assert.doesNotMatch(html.match(/<button id="header-git"[^>]*>/)[0],/disabled/);
 assert.match(html,/id="git-panel"/);assert.match(html,/id="git-connect"/);assert.match(html,/id="git-repos"/);
 assert.match(js,/if\(!\$\("project"\).value\)setView\("git"\)/);
 assert.doesNotMatch(css,/#header-(git|chat)\[data-attention=true\]/);
 assert.match(js,/toggleConfig\("settings"\)/);assert.match(js,/other.open=false/);
 assert.match(js,/gitToken:active.token,gitAccount:active.account/);
 assert.doesNotMatch(js,/storage.local.set\(\{gitToken/);
});

test("Git token suggested name is editable",()=>{const html=read("popup.html"),js=read("popup.mjs");const input=html.match(/<input id="git-token-name"[^>]*>/)[0];assert.doesNotMatch(input,/readonly|disabled/);assert.match(js,/if\(!tokenNameEdited\)/);});

test("Git ends at project selection, IA owns the account, project and agents",()=>{
 const html=read("popup.html");
 const panel=id=>html.match(new RegExp('<main id="'+id+'-panel"[^>]*>([\\s\\S]*?)</main>'))[1];
 const git=panel("git"),ai=panel("ai");
 assert.deepEqual([...git.matchAll(/<h2>(\d)\./g)].map(m=>m[1]),["1","2","3","4"]);
 for(const id of ["chat-confirm","ai-use-project","activate-project","manage-role"]){
  assert.ok(ai.includes('id="'+id+'"'));assert.ok(!git.includes('id="'+id+'"'));
 }
 for(const id of ["git","chat","db"]){
  assert.ok(html.includes('aria-describedby="'+id+'-tip"'));
  assert.ok(html.includes('id="'+id+'-tip" role="tooltip"'));
 }
 assert.match(read("popup.css"),/\.service:hover \+ \.service-tip,\.service:focus-visible \+ \.service-tip/);
});
