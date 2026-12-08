// Explicit, reversible, local presentation only. Self-contained for Firefox injection.
export function setSignalBadges(expectedUrl,markers,mode){
 const key="__bjbCompactV1",here=()=>location.origin+location.pathname.replace(/\/$/,"");
 if(here()!==expectedUrl)return {status:"wrong-conversation",count:0};
 globalThis[key]?.restore();
 if(mode==="restore")return {status:"ok",count:0};
 if(mode!=="compact"||!Array.isArray(markers)||markers.length>100||markers.some(x=>typeof x!=="string"||x.length>250))return {status:"invalid",count:0};
 const uuid="[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";
 const re=new RegExp("^([^ ]+) ⟦BJB/1\\|"+uuid+"\\|"+uuid+"\\|"+uuid+"\\|(TX|OK|BL|VA|JR|PA|RE|SEC)\\|(A[0-9]{2}|[0-9]{2}|PILOTE|GIT)\\|"+uuid+"\\|END:BJB/1⟧$");
 const types={TX:["⇄","Transmission"],OK:["✓","Travail terminé"],BL:["⚠","Blocage"],VA:["◆","Validation requise"],JR:["↻","Journal Git"],PA:["⏸","Pause"],RE:["▶","Reprise"],SEC:["⛨","Alerte sécurité"]};
 const allowed=new Map();
 for(const marker of markers){const m=re.exec(marker);if(m&&m[0]===marker&&types[m[2]][0]===m[1]&&(m[3]!=="GIT"||m[2]==="JR"))allowed.set(marker,m);}
 const visible=e=>e.getClientRects().length>0;
 let roots=[...document.querySelectorAll(".thread-scroll-container")].filter(visible);
 roots=roots.filter(r=>!roots.some(x=>x!==r&&r.contains(x)));
 if(!roots.length)roots=[...document.querySelectorAll("main")].filter(visible);
 if(roots.length!==1)return {status:"unavailable",count:0};
 const records=[],exclude='[class~="group/user-message"],[data-message-author-role="user"],[data-author-role="user"],[data-turn="user"],form,textarea,[contenteditable="true"],pre,code,blockquote,[hidden],[aria-hidden="true"],details,button,a';
 const desc="p,li,div,pre,code,blockquote,form,textarea,[contenteditable=true],details,button,a,input,select,img,svg";
 let interval,active=true;
 const restore=()=>{
 if(!active)return;active=false;clearInterval(interval);
 for(const r of records){try{r.badge.remove();if(r.el.style.getPropertyValue("display")==="none"&&r.el.style.getPropertyPriority("display")==="important"){if(r.display)r.el.style.setProperty("display",r.display,r.priority);else r.el.style.removeProperty("display");}}catch{}}
 try{browser.storage.onChanged.removeListener(changed);}catch{}
 if(globalThis[key]?.restore===restore)delete globalThis[key];
 };
 const changed=(changes,area)=>{if(area==="local"&&(changes.routes||changes.bjbState))restore();};
 const valid=()=>here()===expectedUrl&&records.every(r=>r.el.isConnected&&r.badge.isConnected&&r.el.textContent===r.marker&&r.el.nextElementSibling===r.badge);
 const matches=()=>{if(!valid()){restore();return [];}return [...new Set(records.map(r=>r.marker))];};
 try{
 for(const el of roots[0].querySelectorAll("p,li,div")){
 if(records.length>=100)break;
 if(!visible(el)||el.closest(exclude)||el.querySelector(desc))continue;
 const marker=el.innerText,m=allowed.get(marker);
 // Only replace the display of a complete standalone line; never hide surrounding text.
 if(!m||el.textContent!==marker)continue;
 const badge=document.createElement("details"),summary=document.createElement("summary"),full=document.createElement("div");
 badge.style.cssText="display:block;width:fit-content;max-width:100%;margin:6px 0;padding:7px 10px;border:1px solid #579da3;border-radius:9px;background:#152a38;color:#edf9ff;font:600 13px/1.5 system-ui;overflow-wrap:anywhere";
 summary.style.cssText="cursor:pointer;color:#a6f0e2;white-space:normal";
 summary.textContent=types[m[2]][0]+" "+types[m[2]][1]+" · "+m[3]+" · BAW Bridge (non vérifié)";
 full.style.cssText="font:400 11px/1.5 monospace;padding-top:8px;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text";
 full.textContent="Signal non attribué, non vérifié.\n"+marker;
 const note=document.createElement("div");note.textContent="Proposition non vérifiée";note.style.cssText="font:400 11px/1.4 system-ui;color:#ffd69a";
 badge.append(summary,note,full);
 const r={el,badge,marker,display:el.style.getPropertyValue("display"),priority:el.style.getPropertyPriority("display")};
 records.push(r);el.after(badge);el.style.setProperty("display","none","important");
 }
 if(records.length){globalThis[key]={restore,matches};browser.storage.onChanged.addListener(changed);interval=setInterval(()=>{if(!valid())restore();},500);}
 return {status:"ok",count:records.length};
 }catch{restore();return {status:"error",count:0};}
}
