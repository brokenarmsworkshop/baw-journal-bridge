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
