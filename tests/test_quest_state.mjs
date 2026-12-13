import test from "node:test";import assert from "node:assert/strict";import {transition,normalizeQuest,foldDue,buildAcquisResume} from "../extension/quest-state.mjs";
test("quest lifecycle requires explicit validation and preserves history",()=>{const t={at:"2026-12-09T12:00:00Z",origin:"idea",turn:1};let q=transition(null,"propose",t);assert.equal(q.state,"proposed");assert.equal(transition(q,"validate",{...t,text:"x"}),q);q=transition(q,"accept",t);assert.equal(transition(q,"validate",t),q);q=transition(q,"validate",{...t,text:"artifact"});assert.equal(q.state,"validated");q=transition(q,"withdraw",t);assert.equal(q.artifact,"artifact");assert.equal(q.history.length,4);assert.deepEqual(normalizeQuest(q),q)});
test("fold after inactivity, not while focused",()=>{assert.equal(foldDue(1000,61000,1000,false),true);assert.equal(foldDue(1000,61000,2000,false),false);assert.equal(foldDue(1000,61000,1000,true),false)});

test("a resume uses only the explicitly validated copy and its original idea",()=>{
 const t={at:"2026-12-12T12:00:00Z",origin:"Tester une idée"};
 let q=transition(null,"propose",t);
 assert.equal(buildAcquisResume(q),"");
 q=transition(q,"accept",t);
 q=transition(q,"validate",{...t,text:"Un essai reste à reproduire."});
 assert.match(buildAcquisResume(q),/Idée de départ : Tester une idée/);
 assert.ok(buildAcquisResume(q).endsWith("Un essai reste à reproduire."));
 q=transition(q,"withdraw",t);
 assert.equal(buildAcquisResume(q),"");
 assert.equal(q.artifact,"Un essai reste à reproduire.");
});
