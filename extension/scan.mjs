// Explicitly invoked on current ChatGPT tab only. Return destination codes, never text.
export function scanLastAssistant(expectedUrl){
 if(location.origin+location.pathname.replace(/\/$/,"")!==expectedUrl)return {status:"wrong-conversation",roles:[]};
  let nodes=Array.from(document.querySelectorAll('[data-message-author-role="assistant"],[data-turn="assistant"],[data-author-role="assistant"]')),compat=false,detail="";
 // Observed thread layout, with explicit user-group exclusion.
 if(!nodes.length){
 const roots=Array.from(document.querySelectorAll(".thread-scroll-container"));
 const visible=roots.filter(r=>!r.getClientRects||r.getClientRects().length>0);
 const userSelector='[class~="group/user-message"]';
 const layouts=visible.map(root=>({root,users:Array.from(root.querySelectorAll(userSelector)),prose:Array.from(root.querySelectorAll('div[class*="prose" i]'))}));
 const qualified=layouts.filter(x=>x.users.length&&x.prose.length);
 // Nested matching roots represent a single thread; prefer the innermost qualified root.
 const innermost=qualified.filter(x=>!qualified.some(y=>y!==x&&x.root.contains?.(y.root)));
 let safe=0,after=0;
 if(innermost.length===1){const {users,prose}=innermost[0],latestUser=users[users.length-1];
 const candidates=prose.filter(el=>/(^|[^a-z])prose([^a-z]|$)/i.test(el.getAttribute("class")||"")&&!el.closest(userSelector)&&!el.querySelector(userSelector)&&!latestUser.contains(el));
 safe=candidates.length;
 const later=candidates.filter(el=>Boolean(latestUser.compareDocumentPosition(el)&4));
 after=later.length;nodes=later.filter(el=>!later.some(other=>other!==el&&other.contains(el)));compat=nodes.length>0;
 }
 const n=x=>Math.min(x,99999);
 detail="THREAD_R"+n(roots.length)+"_V"+n(visible.length)+"_U"+n(layouts.reduce((a,x)=>a+x.users.length,0))+"_P"+n(layouts.reduce((a,x)=>a+x.prose.length,0))+"_Q"+n(innermost.length)+"_S"+n(safe)+"_A"+n(after);
 }
if(!nodes.length)return {status:"unavailable",roles:[],code:detail||"DOM_NO_ASSISTANT"};
  const text=(nodes[nodes.length-1].innerText||nodes[nodes.length-1].textContent||"").slice(-20000);
  const roles=[];const re=/^\s*(?:[-*#>]+\s*)?(?:\*\*)?(?:transmission\s+(?:à|a|vers|pour)|handoff\s+to)\s+(?:l['’]agent\s+|agent\s+)?(?:\*\*)?(A\d{2}|\d{2}|PILOTE)\b/gimu;
  for(const x of text.matchAll(re)){const r=x[1].toUpperCase();if(!roles.includes(r))roles.push(r);if(roles.length>=10)break;}
  return compat?{status:"ok",roles,code:"DOM_OK_THREAD_PROSE"}:{status:"ok",roles};
}

// Explicit diagnostic: fixed selectors and counts only; no text or attribute values.
export function probeStructure(expectedUrl){
 if(location.origin+location.pathname.replace(/\/$/,"")!==expectedUrl)return {status:"wrong-conversation"};
 const selectors={MAIN:"main",ARTICLES:"article",ROLE_ASSISTANT:'[data-message-author-role="assistant"]',TURN_ASSISTANT:'[data-turn="assistant"]',AUTHOR_ASSISTANT:'[data-author-role="assistant"]',ROLE_USER:'[data-message-author-role="user"]',TURN_USER:'[data-turn="user"]',MESSAGE_ROLE:"[data-message-author-role]",TURN_ATTRIBUTE:"[data-turn]",AUTHOR_ROLE:"[data-author-role]",TURN_TESTID:'[data-testid*="conversation-turn"]',MESSAGE_TESTID:'[data-testid*="message"]',ASSISTANT_TESTID:'[data-testid*="assistant"]',MARKDOWN:".markdown",PROSE:".prose",IFRAMES:"iframe",CHAT_REGION:'[role="log"]',LIVE_REGION:"[aria-live]",ASSISTANT_LABEL:'[aria-label*="assistant" i]',MESSAGE_ID:"[data-message-id]",ARTICLE_ROLE:'[role="article"]',TURN_ID:"[data-turn-id]",TURN_ROLE:"[data-role]",ASSISTANT_CLASS:'[class*="assistant"]'};
 const counts={};for(const [key,selector] of Object.entries(selectors))counts[key]=Math.min(99999,document.querySelectorAll(selector).length);
 counts.OPEN_SHADOW_ROOTS=Math.min(99999,Array.from(document.querySelectorAll("*")).filter(e=>e.shadowRoot).length);
 return {status:"ok",counts};
}

/* User-selected element ancestry only. Never read Selection.toString, textContent, HTML, href or arbitrary attribute values. */
export function probeSelection(expectedUrl){
 if(location.origin+location.pathname.replace(/\/$/,"")!==expectedUrl)return {status:"wrong-conversation"};
 const selection=document.getSelection();
 if(!selection||selection.isCollapsed||!selection.anchorNode)return {status:"no-selection",frames:{total:document.querySelectorAll("iframe").length,accessible:Array.from(document.querySelectorAll("iframe")).filter(f=>{try{return !!f.contentDocument;}catch{return false;}}).length}};
 let el=selection.anchorNode.nodeType===1?selection.anchorNode:selection.anchorNode.parentElement;
 const levels=[],words=["assistant","user","message","messages","turn","conversation","response","answer","reply","chat","markdown","prose","thread","bubble","content","group","sender","author","human","bot","model","ai","sr-only"];
 const attributes=["data-message-author-role","data-turn","data-author-role","data-role","data-testid","data-message-id","data-turn-id","data-message-type","data-author","data-sender","data-speaker","data-type","role","aria-label","aria-roledescription"];
 for(let i=0;el&&i<28;i++,el=el.parentElement){
 const tag=/^[A-Z][A-Z0-9-]{0,20}$/.test(el.tagName)?el.tagName:"OTHER";
 const tokens=new Set();
 for(const a of attributes){if(!el.hasAttribute(a))continue;tokens.add("HAS_"+a.toUpperCase().replace(/-/g,"_"));const value=el.getAttribute(a)||"";for(const w of words){if(new RegExp("(^|[^a-z])"+w+"([^a-z]|$)","i").test(value))tokens.add(a.toUpperCase().replace(/-/g,"_")+"_"+w.toUpperCase().replace(/-/g,"_"));}}
 const classes=el.getAttribute("class")||"";for(const w of words){if(new RegExp("(^|[^a-z])"+w+"([^a-z]|$)","i").test(classes))tokens.add("CLASS_"+w.toUpperCase().replace(/-/g,"_"));}
 // Only structural class tokens from a narrow, fixed vocabulary; never arbitrary classes.
 const known=/^(?:[a-z]+:)*(?:not-)?(?:prose(?:-[a-z]+)*|group(?:\/[a-z-]+)?|(?:assistant|user|message|conversation|turn|response|chat|thread|bubble)(?:[-_/][a-z]+)*)$/;
 for(const cls of classes.split(/\s+/)){if(cls.length<=60&&known.test(cls))tokens.add("EXACT_"+cls.toUpperCase().replace(/-/g,"_DASH_").replace(/\//g,"_SLASH_").replace(/:/g,"_COLON_"));}
 // Classify only familiar controls by fixed labels, not arbitrary title or text.
 const labels={COPY:/^(?:copy|copier)(?: response| message| la réponse)?$/i,GOOD:/^(?:good response|thumbs up|bonne réponse|réponse utile|j'aime)$/i,BAD:/^(?:bad response|thumbs down|mauvaise réponse|réponse inutile|je n'aime pas)$/i,READ:/^(?:read aloud|lire à voix haute|lecture à voix haute)$/i,RETRY:/^(?:retry|regenerate|réessayer|régénérer)$/i,EDIT:/^(?:edit|modifier)(?: message| le message)?$/i};
 const controls={};for(const b of Array.from(el.querySelectorAll?.("button,[role=button]")||[]).slice(0,200)){for(const label of [b.getAttribute("aria-label"),b.getAttribute("title")]){if(!label)continue;for(const [k,re] of Object.entries(labels)){if(re.test(label.trim()))controls[k]=(controls[k]||0)+1;}}}
 for(const [k,n] of Object.entries(controls))tokens.add("CONTROL_"+k+"_"+n);
 levels.push({tag,children:Math.min(99999,el.children.length),siblings:Math.min(99999,el.parentElement?.children.length||0),tokens:[...tokens].slice(0,30)});
 }
 return {status:"ok",levels};
}
