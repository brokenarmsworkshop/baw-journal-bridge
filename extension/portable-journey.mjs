import {normalizeDraft} from "./quest-core.mjs";

export const MAX_JOURNEY_BYTES=4*1024*1024;
const fields=["idea","dialogueTitle","prepared","progress","cadrage","quest","journalEnabled","entries"];

function portable(data){
 const draft=normalizeDraft(data);
 if(!draft?.idea.trim())throw Error("Le parcours doit contenir une idée.");
 return Object.fromEntries(fields.map(key=>[key,draft[key]]));
}

export function exportJourney(data){
 const draft=portable(data);
 const body=["# Parcours Bridge", "## Idée\n\n"+draft.idea];
 if(draft.cadrage)body.push("## Cadrage\n\n"+draft.cadrage);
 if(draft.quest?.artifact&&draft.quest.artifact!==draft.cadrage)body.push("## Copie de bibliothèque\n\n"+draft.quest.artifact);
 if(draft.entries.length)body.push("## Journal\n\n"+draft.entries.map(entry=>"- "+entry.text+(entry.evidence?"\n  - Preuve : "+entry.evidence:"")+(entry.nextAction?"\n  - Prochain geste : "+entry.nextAction:"")).join("\n"));
 body.push("## Données de reprise\n\nÀ conserver pour rouvrir le parcours dans le Bridge.",
  "```bjb-parcours-v1\n"+JSON.stringify(draft)+"\n```");
 return body.join("\n\n")+"\n";
}

export function importJourney(markdown){
 if(typeof markdown!=="string"||new TextEncoder().encode(markdown).length>MAX_JOURNEY_BYTES)throw Error("Ce fichier dépasse la limite de 4 Mio.");
 const block=markdown.match(/(?:^|\r?\n)```bjb-parcours-v1\r?\n([^\r\n]+)\r?\n```\s*$/);
 if(!block)throw Error("Choisissez un fichier de parcours exporté par le Bridge.");
 let data;
 try{data=JSON.parse(block[1]);}catch{throw Error("Les données de reprise sont illisibles.");}
 return portable(data);
}
