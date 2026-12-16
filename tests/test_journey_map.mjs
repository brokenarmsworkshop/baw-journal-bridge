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
