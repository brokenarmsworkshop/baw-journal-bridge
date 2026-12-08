export const ICONS=Object.freeze({TX:"⇄",OK:"✓",BL:"⚠",VA:"◆",JR:"↻",PA:"⏸",RE:"▶",SEC:"⛨"});
const uuid="[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";
const validId=new RegExp("^"+uuid+"$");
const pattern=new RegExp("^([^ ]+) ⟦BJB/1\\|("+uuid+")\\|("+uuid+")\\|("+uuid+")\\|(TX|OK|BL|VA|JR|PA|RE|SEC)\\|(A[0-9]{2}|[0-9]{2}|PILOTE|GIT)\\|("+uuid+")\\|END:BJB/1⟧$");
export function parseSignal(line){
 if(typeof line!=="string"||line.includes("\n")||line.includes("\r"))return null;
 const m=pattern.exec(line);if(!m||m[0]!==line||ICONS[m[5]]!==m[1]||(m[6]==="GIT"&&m[5]!=="JR"))return null;
 return {bridgeId:m[2],projectId:m[3],conversationId:m[4],type:m[5],destination:m[6],eventId:m[7]};
}
export function formatSignal(x){
 const line=ICONS[x.type]+" ⟦BJB/1|"+[x.bridgeId,x.projectId,x.conversationId,x.type,x.destination,x.eventId].join("|")+"|END:BJB/1⟧";
 if(!parseSignal(line))throw Error("Signal invalide");return line;
}
export function issueSignal(state,route,type,destination,makeId=()=>crypto.randomUUID()){
 const bridgeId=validId.test(state?.bridgeId)?state.bridgeId:makeId();
 const projects={...(state?.projects||{})}, projectId=Object.hasOwn(projects,route.project)&&validId.test(projects[route.project])?projects[route.project]:makeId();
 projects[route.project]=projectId;
 const conversationId=validId.test(route.conversationId)?route.conversationId:makeId();
 const eventId=makeId(),marker=formatSignal({bridgeId,projectId,conversationId,type,destination,eventId});
 const issued=Array.isArray(state?.issued)?state.issued:[];
 if(issued.some(x=>x.eventId===eventId))throw Error("Collision identifiant événement");
 return {route:{...route,conversationId},state:{bridgeId,projects,issued:[...issued,{eventId,marker}].slice(-100)},marker};
}
export function issuedFor(state,route){
 if(!route?.conversationId||!Object.hasOwn(state?.projects||{},route.project))return [];
 const seen=new Set(),out=[];
 for(const entry of (Array.isArray(state?.issued)?state.issued:[]).slice(-100)){
 const p=parseSignal(entry.marker);if(!p||p.eventId!==entry.eventId||p.bridgeId!==state.bridgeId||p.projectId!==state.projects[route.project]||p.conversationId!==route.conversationId||seen.has(p.eventId))continue;
 seen.add(p.eventId);out.push(entry.marker);
 }return out;
}
