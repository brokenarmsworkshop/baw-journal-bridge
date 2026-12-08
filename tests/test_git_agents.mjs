import test from "node:test";
import assert from "node:assert/strict";
import {hasOpeningMessage, linkNewConversation, readGitAgents} from "../extension/git-agents.mjs";

const profile = {repo: "example/project", branch: "feature/agents"};
const fakeResponse = body => async () => ({ok: true, text: async () => body});

test("reads the configured Git mandate and keeps its labels and order", async () => {
 const agents = await readGitAgents(profile, async (url, options) => {
  assert.equal(url.pathname, "/repos/example/project/contents/agents/MANDATS.md");
  assert.equal(url.searchParams.get("ref"), "feature/agents");
  assert.equal(options.credentials, "omit");
  return {ok: true, text: async () => "# Mandats\r\n- A00: Pilotage\r\n* A03: Recette et accessibilité"};
 });
 assert.deepEqual(agents, [{role: "A00", label: "Pilotage"}, {role: "A03", label: "Recette et accessibilité"}]);
});

test("rejects inaccessible, empty and ambiguous Git mandates", async () => {
 await assert.rejects(readGitAgents(profile, async () => ({ok: false})), /inaccessibles/);
 await assert.rejects(readGitAgents(profile, fakeResponse("# Mandats")), /Aucun rôle/);
 await assert.rejects(readGitAgents(profile, fakeResponse("- A03: Recette\n- A03: Autre")), /double/);
});

test("adds a missing conversation without changing A00 or replacing a linked role or URL", () => {
 const a00 = {project: "demo", role: "A00", url: "https://chatgpt.com/c/coord", bjbAuto: true};
 const draft = {project: "demo", role: "A03"};
 const existing = [a00];
 assert.equal(linkNewConversation(existing, draft, a00.url), existing);
 assert.equal(linkNewConversation(existing, draft, "https://chatgpt.com/"), existing);
 const linked = linkNewConversation(existing, draft, "https://chatgpt.com/c/qa?test=true");
 assert.equal(linked[0], a00);
 assert.deepEqual(linked[1], {...draft, url: "https://chatgpt.com/c/qa"});
 assert.equal(linkNewConversation(linked, draft, "https://chatgpt.com/c/another"), linked);
});

test("the prepared phrase must match in a user message on the exact chat", () => {
 globalThis.location = {origin: "https://chatgpt.com", pathname: "/c/qa"};
 globalThis.document = {querySelectorAll: selector => {
  assert.doesNotMatch(selector, /assistant/);
  return [{innerText: "A03 — Recette. Référence unique."}];
 }};
 try {
  assert.equal(hasOpeningMessage("https://chatgpt.com/c/qa", "A03 — Recette. Référence unique."), true);
  assert.equal(hasOpeningMessage("https://chatgpt.com/c/other", "A03 — Recette. Référence unique."), false);
  assert.equal(hasOpeningMessage("https://chatgpt.com/c/qa", "A03 — Recette. Autre référence."), false);
 } finally {
  delete globalThis.location;
  delete globalThis.document;
 }
});

test("recognizes only ChatGPT project home pages for new agent tabs",async()=>{
 const {projectHomeUrl}=await import("../extension/git-agents.mjs");
 const home="https://chatgpt.com/g/g-p-example-atelier/project";
 assert.equal(projectHomeUrl(home+"/?source=test#top"),home);
 for(const other of ["https://chatgpt.com/",home.replace("/project","/c/example"),home.replace("chatgpt.com","example.org"),home.replace("g-p-","g-"),home.replace("https:","http:")]){
  assert.equal(projectHomeUrl(other),null);
 }
});
