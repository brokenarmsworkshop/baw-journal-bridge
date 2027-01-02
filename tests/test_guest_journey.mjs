import test from "node:test";
import assert from "node:assert/strict";
import {guestJourney,guestPrompt,localOutline} from "../extension/guest-journey.mjs";

test("guest limits are declared and do not block the local milestone",()=>{
 const blocked=guestJourney({access:"limit"});
 assert.match(blocked.limit,/signalez/);
 assert.equal(guestJourney().limit,"");
 assert.match(guestJourney({access:"guest"}).next,/Collez/);
 assert.match(guestJourney({drafted:true}).next,/signe de réussite/);
 assert.match(guestJourney({reviewed:true,access:"login"}).next,/Exportez/);
 assert.match(guestJourney({reviewed:true,restored:true,access:"login"}).next,/jalon est franchi/);
 assert.doesNotMatch(guestJourney({restored:true}).next,/jalon est franchi/);
});

test("chat and local scaffolds preserve the idea and ask for observable outcomes",()=>{
 const idea="  Réparer un vélo.  ";
 assert.ok(guestPrompt(idea).endsWith("Réparer un vélo."));
 assert.match(guestPrompt(idea),/sans achat ni compte supplémentaire/);
 assert.match(localOutline(idea),/## Signe de réussite/);
 assert.match(localOutline(idea),/Réparer un vélo\./);
});
