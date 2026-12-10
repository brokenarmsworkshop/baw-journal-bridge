export function conversationUrl(raw) {
 if(typeof raw!=="string")return null;
 const match=/^https:\/\/chatgpt\.com(\/(?:g\/[A-Za-z0-9_-]+\/)?c\/[A-Za-z0-9_-]+)\/?(?:[?#][^\s]*)?$/.exec(raw);
 return match&&match[0]===raw?"https://chatgpt.com"+match[1]:null;
}

export function conversationId(raw) {
 return conversationUrl(raw)?.split("/").at(-1)||null;
}

export function sameConversation(a,b) {
 const id=conversationId(a);
 return id!==null&&id===conversationId(b);
}

export function uniqueConversationRoute(routes,url) {
 const matches=Array.isArray(routes)?routes.filter(route=>sameConversation(route?.url,url)):[];
 return matches.length===1?matches[0]:null;
}
