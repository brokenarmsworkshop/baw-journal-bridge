const root="https://api.github.com";
export function validRepo(value){return typeof value==="string"&&/^[-A-Za-z0-9_.]+\/[-A-Za-z0-9_.]+$/.test(value)&&value.split("/").every(x=>x!=="."&&x!=="..");}
export function normalizeToken(value){const t=String(value||"").trim();if(!/^github_pat_[A-Za-z0-9_]{20,250}$/.test(t))throw Error("Utilise un jeton GitHub à granularité fine (github_pat_…).");return t;}
async function gitResponse(path,token,request){
 if(typeof path!=="string"||!/^\/(?:user(?:\/repos)?(?:\?|$)|repos\/)/.test(path))throw Error("Requête Git non autorisée.");
 const url=new URL(path,root);if(url.origin!==root)throw Error("Destination Git invalide.");
 const headers={Accept:"application/vnd.github+json"};if(token)headers.Authorization="Bearer "+normalizeToken(token);
 let response;try{response=await request(url,{method:"GET",headers,credentials:"omit",redirect:"error",cache:"no-store"});}catch{throw Error("GitHub injoignable. Vérifie le réseau et l’autorisation Firefox.");}
 if(!response.ok){if(response.status===401)throw Object.assign(Error("Jeton refusé ou expiré. Reconnecte le compte."),{status:401});if(response.status===403||response.status===429)throw Error("Accès refusé ou limite GitHub atteinte.");if(response.status===404)throw Error("Dépôt ou fichier introuvable, ou accès insuffisant.");throw Error("GitHub indisponible.");}
 return response;
}
export async function gitGet(path,token="",request=fetch){
 const response=await gitResponse(path,token,request);
 return response.json();
}
export async function readAccount(token,request=fetch){
 const response=await gitResponse("/user",token,request);
 const account=await response.json();
 if(!account||typeof account.login!=="string"||!/^[-A-Za-z0-9]+$/.test(account.login))throw Error("Compte GitHub non reconnu.");
 const expiresAt=Date.parse(response.headers?.get("github-authentication-token-expiration")||"");
 return Number.isFinite(expiresAt)?{login:account.login,expiresAt}:{login:account.login};
}
export async function listRepos(token,request=fetch){
 const repos=new Map();let truncated=false;
 for(let page=1;page<=10;page++){
  const rows=await gitGet("/user/repos?per_page=100&sort=updated&page="+page,token,request);
  if(!Array.isArray(rows))throw Error("Liste GitHub invalide.");
  for(const r of rows)if(validRepo(r.full_name)&&typeof r.default_branch==="string")repos.set(r.full_name,{repo:r.full_name,branch:r.default_branch,private:r.private===true});
  if(rows.length<100)break;if(page===10)truncated=true;
 }
 return {repos:[...repos.values()],truncated};
}
export async function checkProfile(p,token="",request=fetch){
 if(!validRepo(p?.repo))throw Error("Dépôt invalide.");
 const paths=[p.journal,p.pilot,p.rules,"agents/MANDATS.md"];
 if(!p.branch||p.branch.length>200||paths.some(path=>typeof path!=="string"||path.length>200||!path.split("/").every(x=>/^[A-Za-z0-9_.-]+$/.test(x)&&x!=="."&&x!=="..")))throw Error("Branche ou chemins Git invalides.");
 const out=[];
 for(const path of paths){
  const u="/repos/"+p.repo+"/contents/"+path.split("/").map(encodeURIComponent).join("/")+"?ref="+encodeURIComponent(p.branch);
  try{const item=await gitGet(u,token,request);out.push({path,ok:item.type==="file"});}catch(e){out.push({path,ok:false,error:e.message});}
 }
 return out;
}
