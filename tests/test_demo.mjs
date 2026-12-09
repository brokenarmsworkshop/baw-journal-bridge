import test from "node:test";import assert from "node:assert/strict";import {demoModels,demoRoles,demoTransmission} from "../extension/demo.mjs";
test("eight local contexts and stable role codes",()=>{assert.equal(Object.keys(demoModels).length,8);for(const id of Object.keys(demoModels)){assert.equal(demoRoles(id)[0].role,"A00");assert.match(demoTransmission(id),/Rien n’est envoyé/);}});
test("unknown context rejected",()=>assert.throws(()=>demoRoles("__proto__")));
