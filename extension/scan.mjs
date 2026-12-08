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
