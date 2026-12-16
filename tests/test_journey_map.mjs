import test from "node:test";
import assert from "node:assert/strict";
import {exportJourney,importJourney} from "../extension/portable-journey.mjs";
import {journeyPoints} from "../extension/journey-map.mjs";

test("the restored map links only explicitly recorded evidence and next actions",()=>{
 const event={at:"2026-12-12",state:"validé"};
 const source={idea:"Idée",entries:[
  {text:"Décision sans détails",events:[event]},
  {text:"Décision avec preuve",evidence:"Carnet de test",nextAction:"Refaire l’essai",events:[event]},
  {text:"Décision retirée",nextAction:"Ancienne action",events:[{...event,state:"retiré"}]}
 ]};
 const points=journeyPoints(importJourney(exportJourney(source)));
 assert.equal(points.find(point=>point.id==="decision-1-evidence").text,"Carnet de test");
 assert.deepEqual(points.filter(point=>point.resume).map(point=>point.text),["Refaire l’essai"]);
 assert.equal(points.filter(point=>point.parent==="decision-0").length,0);
});

test("the handoff follows the selected decision and preserves its declared reference",()=>{
 const valid={at:"2026-12-12",state:"validé"};
 const withdrawn={at:"2026-12-13",state:"retiré"};
 const points=journeyPoints(importJourney(exportJourney({
  idea:"Idée à reprendre",entries:[
   {text:"Vérifier sur cible",evidence:"Carnet 3",nextAction:"Lancer un essai fictif",events:[valid]},
   {text:"Autre piste",nextAction:"Action retirée",events:[valid,withdrawn]}
  ]
 })));
 const prompt=points.find(point=>point.id==="decision-0-next").handoff;
 assert.match(prompt,/Idée à reprendre/);
 assert.match(prompt,/Décision conservée : Vérifier sur cible/);
 assert.match(prompt,/Référence de preuve à vérifier : Carnet 3/);
 assert.match(prompt,/Prochain geste : Lancer un essai fictif/);
 assert.equal(points.find(point=>point.id==="decision-1-next").handoff,"");
});

test("branches advance horizontally while orbital details stay in the decision sector",async()=>{
 const {branchPositions,orbitalPositions}=await import("../extension/journey-map.mjs");
 const points=[
  {id:"idea"},{id:"decision",parent:"idea"},{id:"other",parent:"idea"},
  {id:"proof",parent:"decision"},{id:"action",parent:"decision"}
 ];
 const branch=branchPositions(points);
 assert.ok(branch.idea.x<branch.decision.x && branch.decision.x<branch.proof.x);
 assert.ok(branch.proof.y<branch.decision.y && branch.decision.y<branch.action.y);
 const orbit=orbitalPositions(points);
 assert.deepEqual(orbit.idea,{x:0,y:0});
 assert.ok(orbit.other.x<0 && orbit.decision.x>0);
 assert.ok(orbit.proof.x>orbit.decision.x && orbit.action.x>orbit.decision.x);
 assert.equal(orbit.proof.y,-orbit.action.y);
});
