import test from "node:test";
import assert from "node:assert/strict";
import {exportJourney,importJourney} from "../extension/portable-journey.mjs";
import {transition} from "../extension/quest-state.mjs";

test("Markdown preserves the idea, reviewed copy, quest and local journal",()=>{
 const idea="Une idée\n\n```bjb-parcours-v1\nExemple de bloc dans le texte\n```";
 const at="2026-12-12T12:00:00Z";
 const proposed=transition(null,"propose",{at,origin:idea});
 const active=transition(proposed,"accept",{at});
 const quest=transition(active,"validate",{at,text:"Cadrage relu"});
 const entries=[{text:"Vérification à faire",events:[{at,state:"validé"}]}];
 const markdown=exportJourney({idea,prepared:true,progress:true,cadrage:"Cadrage modifié",quest,journalEnabled:true,entries});
 assert.match(markdown,/## Copie de bibliothèque\n\nCadrage relu/);
 assert.deepEqual(importJourney(markdown.replaceAll("\n","\r\n")),{
  idea,dialogueTitle:"",prepared:true,progress:true,cadrage:"Cadrage modifié",quest,journalEnabled:true,entries
 });
});

test("connections, observation and permissions are excluded even from a modified export",()=>{
 const fields={idea:"Idée",boundPath:"/c/example",tabId:8,prompt:"old",persistIdea:true,metrics:true,replySeen:true,turn:5};
 assert.doesNotMatch(exportJourney(fields),/example|persistIdea|metrics|replySeen/);
 const altered="```bjb-parcours-v1\n"+JSON.stringify(fields)+"\n```";
 assert.deepEqual(Object.keys(importJourney(altered)),["idea","dialogueTitle","prepared","progress","cadrage","quest","journalEnabled","entries"]);
 assert.throws(()=>importJourney("# Un autre fichier"),/exporté par le Bridge/);
 assert.throws(()=>importJourney("```bjb-parcours-v1\n{\n```"),/illisibles/);
 assert.throws(()=>exportJourney({idea:" "}),/contenir une idée/);
});

test("P0: preserve the last character or reject an oversized journey before normalization",()=>{
 const data={idea:"Semis",cadrage:"a".repeat(29997)+"FIN"};
 assert.equal(importJourney(exportJourney(data)).cadrage,data.cadrage);
 data.cadrage+="!";
 assert.throws(()=>exportJourney(data),/reprise intégrale/);
 const file=value=>["```bjb-parcours-v1",JSON.stringify(value),"```"].join("\n");
 assert.throws(()=>importJourney(file(data)),/reprise intégrale/);
 assert.throws(()=>importJourney(file({idea:"Semis",quest:{state:"validated",history:[]}})),/incomplet/);
});
