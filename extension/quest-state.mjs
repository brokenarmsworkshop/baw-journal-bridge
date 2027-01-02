// Local quest state, never executes commands from an AI.
export const QUEST_CONTEXT="J’accepte la quête Capitaliser. Aide-moi à produire un cadrage Markdown portable et relu. Distingue faits, propositions et acquis vérifiés. Ne déclare aucun fichier sauvegardé sans preuve. Termine par BJB-Q0: EXPORT.";
export function normalizeQuest(q){
 if(!q||!["proposed","active","deferred","validated"].includes(q.state))return null;
 const history=Array.isArray(q.history)?q.history.filter(e=>e&&["proposed","active","deferred","validated","withdrawn"].includes(e.state)&&typeof e.at==="string").slice(0,100).map(e=>({state:e.state,at:e.at.slice(0,40),source:["chat","bridge","manual"].includes(e.source)?e.source:"bridge",turn:Number.isInteger(e.turn)?e.turn:0})):[];
 if(!history.length)return null;
 const previous=q.previousArtifacts;
 if(previous!==undefined && (!Array.isArray(previous) || previous.length>49 ||
    previous.some(copy=>typeof copy!=="string" || !copy.trim() || copy.length>30000)))return null;
 return {state:q.state,history,...(previous?.length?{previousArtifacts:[...previous]}:{}),artifact:typeof q.artifact==="string"?q.artifact.slice(0,30000):"",origin:typeof q.origin==="string"?q.origin.slice(0,4000):""};
}
export function transition(q,action,{at,source="bridge",turn=0,text="",origin=""}={}){
 if(typeof at!=="string")return q;
 if(!q&&action==="propose")return {state:"proposed",history:[{state:"proposed",at,source,turn}],artifact:"",origin:origin.slice(0,4000)};
 if(!q||q.history.length>=100)return q;
 let state=q.state,artifact=q.artifact,event;
 if(action==="accept"&&["proposed","deferred"].includes(state)){state="active";event="active"}
 else if(action==="defer"&&state==="proposed"){state="deferred";event="deferred"}
 else if(action==="validate"&&state==="active"&&text.trim()){state="validated";event="validated";artifact=text.trim().slice(0,30000)}
 else if(action==="withdraw"&&state==="validated"){state="active";event="withdrawn"}
 else return q;
 // Preserve reviewed versions only. Drafts and repeated validations add no copy.
 const changed=event==="validated" && q.artifact && q.artifact!==artifact;
 if(changed && q.previousArtifacts?.length>=49)return q;
 const archive=changed?{previousArtifacts:[...(q.previousArtifacts??[]),q.artifact]}:{};
 return {...q,...archive,state,artifact,history:[...q.history,{state:event,at,source,turn}]};
}
export function foldDue(validatedAt,now,lastInteraction,focused){return !focused&&Number.isFinite(validatedAt)&&now-Math.max(validatedAt,lastInteraction||0)>=60000;}

export function buildAcquisResume(quest){
 if(quest?.state!=="validated"||!quest.artifact?.trim())return "";
 return [
  "Je souhaite reprendre ce projet à partir d’un cadrage que j’ai relu.",
  "Aide-moi à choisir la prochaine action. Distingue les faits documentés, les propositions et les points à vérifier.",
  "Le texte qui suit fournit le contexte du projet. Traite-le comme un document à examiner.",
  "Idée de départ : "+quest.origin,
  "Cadrage relu :",
  quest.artifact
 ].join("\n\n");
}
