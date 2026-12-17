import {renderJourneyMap} from "./journey-map.mjs";
import {normalizeDraft} from "./quest-core.mjs";
import {buildAcquisResume} from "./quest-state.mjs";
const $=id=>document.getElementById(id);
const raw=new URLSearchParams(location.search).get("window");
const windowId=raw!==null&&/^\d+$/.test(raw)?Number(raw):null;
const key="q000DraftWindow:"+windowId;
let artifact="",resume="",revision=0,clearMap=()=>{};
function para(text){const p=document.createElement("p");p.className="history";p.textContent=text;return p;}
async function render(){const token=++revision;clearMap();clearMap=()=>{};artifact="";resume="";$("space-feedback").textContent="";$("space-export").hidden=true;$("space-copy").hidden=true;$("space-body").replaceChildren();
 const library=location.hash==="#library",map=location.hash==="#map";$("space-title").textContent=map?"Carte du projet":library?"Votre bibliothèque":"Votre journal des quêtes";
 try{const w=await browser.windows.getCurrent();if(w.incognito||windowId===null||w.id!==windowId)throw Error();const data=normalizeDraft((await browser.storage.session.get(key))[key]);if(token!==revision)return;if(map){$("space-state").textContent="";clearMap=renderJourneyMap($("space-body"),data);return;}const q=data?.quest;
 if(!q?.history.some(e=>e.state==="validated")){$("space-state").textContent=library?"Aucun acquis conservé pour le moment. Utilisez directement l’export dans le Bridge.":q?"Quête "+q.state+" · aucun accomplissement validé.":"Aucune quête accomplie. Poursuivez librement votre projet.";if(!library&&q)$("space-body").append(para(q.history.map(e=>e.at+" · "+e.state).join("\n")));return;}
 $("space-state").textContent=q.state==="validated"?"Acquis validé · session locale":"Validation retirée · copie et historique conservés";
 if(library){artifact=q.artifact;resume=buildAcquisResume(q);$("space-copy").hidden=!resume;$("space-body").append(para(artifact));$("space-export").hidden=!artifact;}else{$("space-body").append(para("Capitaliser · "+(q.state==="validated"?"accomplie":"à reprendre")),para("Idée de départ : "+q.origin),para(q.history.map(e=>e.at+" · "+e.state+" · "+e.source).join("\n")));}}
 catch{if(token===revision)$("space-state").textContent="Aucun acquis disponible dans cette fenêtre. Revenez dans le Bridge.";}
}
$("space-export").addEventListener("click",()=>{if(!artifact)return;const u=URL.createObjectURL(new Blob([artifact],{type:"text/markdown;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download="acquis-capitaliser.md";a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);});
$("space-copy").addEventListener("click",async()=>{
 if(!resume)return;
 const token=revision;
 try{
  await navigator.clipboard.writeText(resume);
  if(token===revision)$("space-feedback").textContent="Consigne copiée. Collez-la dans le chat de votre choix.";
 }catch{
  if(token===revision)$("space-feedback").textContent="Copie indisponible. Vous pouvez exporter le cadrage en Markdown.";
 }
});
window.addEventListener("hashchange",render);browser.storage.onChanged.addListener((changes,area)=>{if(area==="session"&&changes[key])void render()});void render();