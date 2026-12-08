// Standalone function for Firefox scripting injection. Only returns issued markers, no chat content.
export function scanIssuedSignals(expectedUrl,markers){
 if(location.origin+location.pathname.replace(/\/$/,"")!==expectedUrl)return {status:"wrong-conversation",matches:[]};
 if(!Array.isArray(markers)||markers.length>100||markers.some(x=>typeof x!=="string"||x.length>250))return {status:"invalid",matches:[]};
 const visible=e=>e.getClientRects().length>0;
 let roots=[...document.querySelectorAll(".thread-scroll-container")].filter(visible);
 roots=roots.filter(r=>!roots.some(x=>x!==r&&r.contains(x)));
 if(!roots.length)roots=[...document.querySelectorAll("main")].filter(visible);
 if(roots.length!==1)return {status:"unavailable",matches:[]};
 const root=roots[0],allowed=new Set(markers),matches=new Set();
 for(const marker of (globalThis.__bjbCompactV1?.matches?.()||[]))if(allowed.has(marker))matches.add(marker);
 const exclude='[class~="group/user-message"],[data-message-author-role="user"],[data-author-role="user"],[data-turn="user"],form,textarea,[contenteditable="true"],pre,code,blockquote,details,[hidden],[aria-hidden="true"]';
 for(const el of root.querySelectorAll("p,li,div")){
 if(!visible(el)||el.closest(exclude)||el.querySelector("p,li,div,pre,code,blockquote,form,textarea,[contenteditable=true]"))continue;
 for(const line of String(el.innerText||"").split("\n"))if(allowed.has(line))matches.add(line);
 }
 return {status:"ok",matches:[...matches]};
}
