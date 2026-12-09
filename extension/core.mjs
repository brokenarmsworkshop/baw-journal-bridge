export const projects = Object.assign(Object.create(null), {
  demo: Object.freeze({name:"BAW Journal Bridge",visibility:"public",repo:"brokenarmsworkshop/baw-journal-bridge",branch:"main",journal:"journal/README.md",pilot:"ROADMAP.md",rules:"AGENTS.md"})
});
const cleanPath = x => typeof x==="string" && x.length<=200 && x.split("/").every(s=>/^[A-Za-z0-9_.-]+$/.test(s)&&s!=="."&&s!=="..");
export function addProject(id,p){
 if(!/^[a-z0-9-]{1,60}$/.test(id)||id==="demo"||Object.hasOwn(projects,id))throw new Error("Identifiant déjà utilisé ou invalide");
 if(typeof p.name!=="string"||!p.name.trim()||p.name.length>80||/[\r\n\x00-\x1f]/.test(p.name)||!/^[-A-Za-z0-9_.]+\/[-A-Za-z0-9_.]+$/.test(p.repo)||!cleanPath(p.branch)||![p.journal,p.pilot,p.rules].every(cleanPath))throw new Error("Profil Git invalide");
 if(p.repo.split("/").some(s=>s==="."||s===".."))throw new Error("Dépôt invalide");
 projects[id]=Object.freeze({name:p.name.trim(),repo:p.repo,branch:p.branch,journal:p.journal,pilot:p.pilot,rules:p.rules,visibility:["public","private"].includes(p.visibility)?p.visibility:"unknown"});return projects[id];
}
export function getProject(id) {
  if (!Object.hasOwn(projects,id)) throw new Error("Projet inconnu");
  return projects[id];
}
export function journalUrl(id) {
  const p=getProject(id);
  return "https://github.com/"+p.repo+"/blob/"+encodeURIComponent(p.branch)+"/"+p.journal.split("/").map(encodeURIComponent).join("/");
}
export function makePrompt(id, role, mode) {
  const p=getProject(id);
  if (!/^(A[0-9]{2}|[0-9]{2}|PILOTE)$/.test(role)) throw new Error("Rôle invalide : A00, 07 ou PILOTE");
  if (!["resume","handoff"].includes(mode)) throw new Error("Action inconnue");
  const prefix="Projet "+p.name+" — rôle "+role+". Dépôt "+p.repo+", branche "+p.branch+". ";
  const read="Utilise le connecteur GitHub autorisé. Relève le HEAD courant et lis au même SHA "+[...new Set([p.journal,p.pilot,p.rules])].join(", ")+". Lis les transmissions et le mandat applicable; respecte le canon et les permissions du projet. Si Git est inaccessible, annonce-le; ne suppose pas l’état courant. ";
  return prefix+read+(mode==="resume"?"Restitue le dernier état, les preuves, blocages et la prochaine action autorisée. Ne démarre pas de mission non attribuée.":"Prépare une transmission datée : mandat, baseline, travaux réellement effectués, fichiers, tests, limites, revue, destinataire et prochaine action. Aucun versement sans autorisation et contrôle du HEAD.")+" Aucun secret, donnée confidentielle ni accès aux coffres. Ne modifie pas les autres dépôts.";
}

export function updateProject(id,p){const prior=getProject(id);if(id==="demo"||prior.repo!==p.repo||prior.branch!==p.branch)throw Error("Identité du projet inchangée requise.");delete projects[id];try{return addProject(id,p);}catch(e){projects[id]=prior;throw e;}}
