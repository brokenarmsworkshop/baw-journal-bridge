// Local registry: provider routes are private and never exported to Git.
export const REGISTRY_KEY="questDialogueRegistryV1";
export const canonical=raw=>typeof raw==="string"&&/^https:\/\/chatgpt\.com\/c\/[A-Za-z0-9_-]+\/?$/.test(raw)?raw.replace(/\/$/,""):null;
const clean=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
export function normalizeRegistry(raw){
 const entries=[];
 for(const x of Array.isArray(raw?.entries)?raw.entries:[]){
  const route=canonical(x?.route),role=x?.role;
  if(!route||!["idea","support"].includes(role)||entries.some(e=>e.route===route)||(role==="support"&&entries.some(e=>e.role==="support")))continue;
  const e={id:route.split("/").at(-1),role,route,title:clean(x.title,80).replace(/^(?:B!\s*[—–-]\s*|🌉\s*)/u,"")||(role==="support"?"Assistance technique":"Dialogue principal"),stage:["associé","cadrage","progression","capitalisation"].includes(x.stage)?x.stage:"associé"};
  if(role==="idea"&&x.fiche&&typeof x.fiche==="object")e.fiche={initial:clean(x.fiche.initial,4000),current:clean(x.fiche.current,4000)};
  entries.push(e);
 }
 return {version:1,entries};
}
export function validateRegistry(raw){if(raw?.version!==1||!Array.isArray(raw.entries))throw Error("REGISTRY_VERSION");const normalized=normalizeRegistry(raw);if(normalized.entries.length!==raw.entries.length)throw Error("REGISTRY_CORRUPT");return normalized;}
export function lookup(raw,role,route){return normalizeRegistry(raw).entries.find(e=>e.role===role&&(route?e.route===canonical(route):role==="support"))||null;}
export function put(raw,record){
 const reg=normalizeRegistry(raw),incoming=normalizeRegistry({entries:[record]}).entries[0];
 if(!incoming)throw Error("INVALID_ROUTE");
 const old=reg.entries.find(e=>e.route===incoming.route);
 if(old&&old.role!==incoming.role)throw Error("ROLE_CONFLICT");
 if(incoming.role==="support"&&reg.entries.some(e=>e.role==="support"&&e.route!==incoming.route))throw Error("SUPPORT_CONFLICT");
 return normalizeRegistry({entries:[...reg.entries.filter(e=>e.route!==incoming.route),{...old,...incoming,fiche:record.fiche===null?undefined:incoming.fiche||old?.fiche}]});
}
export function drop(raw,route){return {version:1,entries:normalizeRegistry(raw).entries.filter(e=>e.route!==canonical(route))};}
export function migrate(raw,legacySupport,legacyIdeas=[]){
 if(raw!==null&&raw!==undefined)return validateRegistry(raw);
 let reg=normalizeRegistry(raw);
 for(const item of [{role:"support",route:legacySupport,title:"Assistance technique"},...legacyIdeas]){
  if(!item?.route)continue;
  try{reg=put(reg,item)}catch{}
 }
 return reg;
}
export function mergeStage(old,next,withdrawn=false){const order=["associé","cadrage","progression","capitalisation"];if(withdrawn&&old==="capitalisation")return next;return order.indexOf(old)>order.indexOf(next)?old:next;}
export function stageFrom({prepared,replySeen,capitalized}){return capitalized?"capitalisation":replySeen?"progression":prepared?"cadrage":"associé";}
