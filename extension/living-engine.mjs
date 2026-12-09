// BAW Living Engine — local presentation, no execution of proposals.
export const REVIEW_AFTER_MS=7200000;
export function sessionReview({enabled,started,now,offeredFor}={}){
 if(!enabled||!Number.isFinite(started)||!Number.isFinite(now)||started>now||offeredFor===started||now-started<REVIEW_AFTER_MS)return null;
 const minutes=Math.floor((now-started)/60000),hours=Math.floor(minutes/60),rest=minutes%60;
 return {kind:"review",title:"Un moment pour faire le point ?",message:"Environ "+hours+" h"+(rest?" "+rest+" min":"")+" se sont écoulées depuis votre accord de mesure. Ce n'est pas une mesure du travail actif. Souhaitez-vous faire un bilan ?",target:"metrics"};
}
export function opportunityNotice({opportunity,topicsAdded=false,firstReply=false}={}){
 if(topicsAdded)return {kind:"discovery",title:"Une piste à explorer",message:"Un thème évoqué peut justifier une nouvelle possibilité. Regardons son intérêt et ses limites, sans l'activer.",target:"progress"};
 if(opportunity==="EXPORT")return {kind:"discovery",title:"Conserver vos acquis ?",message:"Un cadrage relu et exportable peut vous aider à reprendre ailleurs, sans imposer de compte ni de Git.",target:"export"};
 if(opportunity==="PROJET")return {kind:"discovery",title:"Un projet durable serait-il utile ?",message:"Comparez un projet chez votre fournisseur et un export indépendant. Si le dialogue suffit, aucun nouvel outil n'est nécessaire.",target:"project"};
 if(opportunity==="CONTINUER")return {kind:"discovery",title:"Continuons à explorer",message:"Votre idée a reçu une réponse. Approfondissons-la si cela vous est utile, sans multiplier les outils.",target:"progress"};
 return null;
}
export function createLivingEngine(doc,go){
 const el=id=>doc.getElementById(id),hero=el("hero"),notice=el("spark-notice");
 let current=null;
 function effect(kind){if(doc.hidden)return;hero.dataset.event="idle";void hero.offsetWidth;hero.dataset.event=kind;}
 function clear(){current=null;notice.hidden=true;hero.dataset.event="idle";}
 function offer(next){if(!next)return false;if(current&&current.kind===next.kind&&current.target===next.target&&current.message===next.message)return false;if(current?.kind==="review"&&next.kind!=="review")return false;current=next;el("spark-title").textContent="Sparkie · "+next.title;const action=el("spark-open");action.textContent=({quest:"Ouvrir la quête",export:"Voir les options de conservation",project:"Comparer les options",archive:"Retrouver mes quêtes",metrics:"Consulter mon bilan",help:"Ouvrir l’aide",progress:"Explorer cette piste"})[next.target]||"En savoir plus";const detail=el("spark-detail"),reason=el("spark-reason");if(detail&&reason){detail.open=false;reason.textContent=next.kind==="help"?"Vous avez sollicité le compagnon. Aucune action automatique.":next.kind==="review"?"Vous avez autorisé la mesure. Le bilan reste facultatif.":next.target==="quest"?"Une proposition de capitalisation a été reconnue ou demandée. Vous décidez de l’accepter, de la reporter ou de l’ignorer.":"Une piste liée au dialogue est disponible. Ce n’est ni une instruction ni une validation ; aucun service n’est activé."; }el("spark-message").textContent=next.message;notice.hidden=false;effect("knock");return true;}
 function stage(value){hero.dataset.stage=value;el("world-label").textContent=value==="seed"?"L’ORIGINE":value==="prepared"?"L’IDÉE PREND FORME":"LE DIALOGUE";el("spark-intro").textContent=value==="seed"?"Je suis Sparkie. Qu’aimeriez-vous réaliser ?":value==="prepared"?"Votre idée prend forme. Vous gardez la main.":"Nous avançons à votre rythme.";}
 el("spark-open").addEventListener("click",()=>{const target=current?.target;clear();if(target)go(target);});
 el("spark-dismiss").addEventListener("click",clear);
 doc.addEventListener("visibilitychange",()=>{hero.dataset.paused=doc.hidden?"true":"false";if(doc.hidden)hero.dataset.event="idle";});
 stage(hero.dataset.stage||"seed");hero.dataset.paused=doc.hidden?"true":"false";
 return {stage,offer,clear,effect,hasReview:()=>current?.kind==="review"};
}