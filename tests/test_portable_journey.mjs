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

test("R13: revalidation preserves each previous copy across portable round trips",()=>{
 const idea="Test R13", at="2027-01-02T00:00:00Z";
 const a="Alpha\nΩ", b="Beta\n★", c="Gamma";
 const active=transition(transition(null,"propose",{at,origin:idea}),"accept",{at});
 const quest=transition(active,"validate",{at,text:a});
 const first=exportJourney({idea,cadrage:a,quest});
 let draft=importJourney(first);
 for(const [text,previous] of [[b,[a]],[c,[a,b]]]){
  draft.cadrage=text;
  const edited=importJourney(exportJourney(draft));
  assert.equal(edited.quest.artifact,previous.at(-1));
  const withdrawn=transition(edited.quest,"withdraw",{at});
  const next=transition(withdrawn,"validate",{at,text:edited.cadrage});
  const markdown=exportJourney({...edited,quest:next});
  draft=importJourney(markdown);
  assert.equal(draft.idea,idea);
  assert.equal(draft.cadrage,text);
  assert.equal(draft.quest.state,"validated");
  assert.equal(draft.quest.artifact,text);
  assert.deepEqual(draft.quest.previousArtifacts,previous);
  for(const copy of previous)assert.ok(markdown.includes("\n\n"+copy+"\n"));
 }
 assert.equal(importJourney(first).quest.artifact,a);
});

test("R13: reject damaged version history instead of silently dropping a copy",()=>{
 const at="2027-01-02", quest=transition(null,"propose",{at});
 for(const previousArtifacts of ["bad",[null],["x".repeat(30001)],Array(50).fill("a")]){
  assert.throws(()=>exportJourney({idea:"Test",quest:{...quest,previousArtifacts}}),/incomplet/);
 }
});
