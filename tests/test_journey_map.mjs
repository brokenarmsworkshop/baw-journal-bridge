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
