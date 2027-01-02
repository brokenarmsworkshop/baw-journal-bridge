import {normalizeDraft} from "./quest-core.mjs";

export const MAX_JOURNEY_BYTES=4*1024*1024;
const fields=["idea","dialogueTitle","prepared","progress","cadrage","quest","journalEnabled","entries"];

function portable(data){
 if(data?.idea?.length>4000 || data?.cadrage?.length>30000 || data?.quest?.artifact?.length>30000)
  throw Error("Parcours trop long pour une reprise intégrale (idée 4 000, cadrage 30 000 caractères). Conservez votre original.");
 const draft=normalizeDraft(data);
 if(data?.quest && (!draft?.quest || (draft.quest.state==="validated" && !draft.quest.artifact.trim())))
  throw Error("Acquis ou historique incomplet. Vérifiez le fichier original.");
 if(!draft?.idea.trim())throw Error("Le parcours doit contenir une idée.");
 return Object.fromEntries(fields.map(key=>[key,draft[key]]));
}

export function exportJourney(data){
 const draft=portable(data);
 const body=["# Parcours Bridge", "## Idée\n\n"+draft.idea];
 if(draft.cadrage)body.push("## Cadrage\n\n"+draft.cadrage);
 if(draft.quest?.artifact&&draft.quest.artifact!==draft.cadrage)body.push("## Copie de bibliothèque\n\n"+draft.quest.artifact);
 for(const [index,copy] of (draft.quest?.previousArtifacts??[]).entries())
  body.push("## Ancienne copie "+(index+1)+" (validation retirée)\n\n"+copy);
 if(draft.entries.length)body.push("## Journal\n\n"+draft.entries.map(entry=>"- "+entry.text).join("\n"));
 body.push("## Données de reprise\n\nÀ conserver pour rouvrir le parcours dans le Bridge.",
  "```bjb-parcours-v1\n"+JSON.stringify(draft)+"\n```");
 const markdown=body.join("\n\n")+"\n";
 if(new TextEncoder().encode(markdown).length>MAX_JOURNEY_BYTES)throw Error("Export supérieur à 4 Mio. Réduisez le parcours avant de le sauvegarder.");
 return markdown;
}

export function importJourney(markdown){
 if(typeof markdown!=="string"||new TextEncoder().encode(markdown).length>MAX_JOURNEY_BYTES)throw Error("Ce fichier dépasse la limite de 4 Mio.");
 const block=markdown.match(/(?:^|\r?\n)```bjb-parcours-v1\r?\n([^\r\n]+)\r?\n```\s*$/);
 if(!block)throw Error("Choisissez un fichier de parcours exporté par le Bridge.");
 let data;
 try{data=JSON.parse(block[1]);}catch{throw Error("Les données de reprise sont illisibles.");}
 return portable(data);
}
