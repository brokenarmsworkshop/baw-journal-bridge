// Explicitly invoked on current ChatGPT tab only. Return destination codes, never text.
export function scanLastAssistant(expectedUrl){
 if(location.origin+location.pathname.replace(/\/$/,"")!==expectedUrl)return {status:"wrong-conversation",roles:[]};
  const nodes=document.querySelectorAll('[data-message-author-role="assistant"],[data-turn="assistant"],[data-author-role="assistant"]');
  if(!nodes.length)return {status:"unavailable",roles:[]};
  const text=(nodes[nodes.length-1].innerText||nodes[nodes.length-1].textContent||"").slice(-20000);
  const roles=[];const re=/^\s*(?:[-*#>]+\s*)?(?:\*\*)?(?:transmission\s+(?:à|a|vers|pour)|handoff\s+to)\s+(?:l['’]agent\s+|agent\s+)?(?:\*\*)?(A\d{2}|\d{2}|PILOTE)\b/gimu;
  for(const x of text.matchAll(re)){const r=x[1].toUpperCase();if(!roles.includes(r))roles.push(r);if(roles.length>=10)break;}
  return {status:"ok",roles};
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
 for(let i=0;el&&i<16;i++,el=el.parentElement){
 const tag=/^[A-Z][A-Z0-9-]{0,20}$/.test(el.tagName)?el.tagName:"OTHER";
 const tokens=new Set();
 for(const a of attributes){if(!el.hasAttribute(a))continue;tokens.add("HAS_"+a.toUpperCase().replace(/-/g,"_"));const value=el.getAttribute(a)||"";for(const w of words){if(new RegExp("(^|[^a-z])"+w+"([^a-z]|$)","i").test(value))tokens.add(a.toUpperCase().replace(/-/g,"_")+"_"+w.toUpperCase().replace(/-/g,"_"));}}
 const classes=el.getAttribute("class")||"";for(const w of words){if(new RegExp("(^|[^a-z])"+w+"([^a-z]|$)","i").test(classes))tokens.add("CLASS_"+w.toUpperCase().replace(/-/g,"_"));}
 levels.push({tag,children:Math.min(99999,el.children.length),siblings:Math.min(99999,el.parentElement?.children.length||0),tokens:[...tokens].slice(0,30)});
 }
 return {status:"ok",levels};
}
