import test from "node:test";
import assert from "node:assert/strict";
import {normalizeRegistry,lookup,put,drop,migrate,stageFrom,mergeStage,validateRegistry} from "../extension/dialogue-registry.mjs";
const a="https://chatgpt.com/c/idea-test",b="https://chatgpt.com/c/support-test",c="https://chatgpt.com/c/idea-other";
test("migrate both legacy roles and preserve on reload",()=>{const reg=migrate(null,b,[{role:"idea",route:a}]);assert.equal(reg.entries.length,2);assert.equal(lookup(JSON.parse(JSON.stringify(reg)),"idea",a).id,"idea-test");assert.equal(lookup(reg,"support").route,b);});
test("reject role collision and silent replacement",()=>{const reg=migrate(null,b,[{role:"idea",route:a}]);assert.throws(()=>put(reg,{role:"support",route:a}));assert.throws(()=>put(reg,{role:"support",route:c}));});
test("multiple ideas and initial question retained on update",()=>{let reg=put(null,{role:"idea",route:a,fiche:{initial:"Initial",current:"Reformulated"}});reg=put(reg,{role:"idea",route:c});reg=put(reg,{role:"idea",route:a,stage:"progression"});assert.equal(reg.entries.length,2);assert.equal(lookup(reg,"idea",a).fiche.initial,"Initial");assert.equal(lookup(reg,"idea",a).stage,"progression");});
test("explicit privacy removal and unlink",()=>{let reg=put(null,{role:"idea",route:a,fiche:{initial:"Initial"}});reg=put(reg,{role:"idea",route:a,fiche:null});assert.equal(lookup(reg,"idea",a).fiche,undefined);assert.equal(lookup(drop(reg,a),"idea",a),null);});
test("unknown route is not a recovery target",()=>{assert.equal(lookup(null,"support"),null);assert.equal(lookup(null,"idea",a),null);assert.throws(()=>put(null,{role:"idea",route:"https://other.invalid/c/a"}));});
test("stage from observed progress only",()=>{assert.equal(stageFrom({}),"associé");assert.equal(stageFrom({prepared:true}),"cadrage");assert.equal(stageFrom({replySeen:true}),"progression");assert.equal(stageFrom({capitalized:true}),"capitalisation");});
test("migration never resurrects removed route",()=>{let reg=migrate(null,b,[{role:"idea",route:a}]);reg=drop(reg,a);assert.equal(lookup(migrate(reg,b,[{role:"idea",route:a}]),"idea",a),null);});

test("reopening a saved route does not erase observed progress",()=>{assert.equal(mergeStage("progression","associé"),"progression");assert.equal(mergeStage("capitalisation","progression",true),"progression");});

test("malformed persisted registry fails closed",()=>{assert.throws(()=>validateRegistry({version:1,entries:[{role:"idea",route:"invalid"}]}));assert.throws(()=>migrate({version:99,entries:[]},null));});
