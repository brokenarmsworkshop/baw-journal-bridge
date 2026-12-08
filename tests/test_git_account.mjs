import test from "node:test";import assert from "node:assert/strict";
import {gitGet,readAccount,listRepos,checkProfile,normalizeToken} from "../extension/git-account.mjs";
const token="github_pat_"+ "x".repeat(40);
const response=body=>({ok:true,json:async()=>body});
test("GitHub account validation sends the token only to GitHub API",async()=>{
 assert.deepEqual(await readAccount(token,async(u,o)=>{assert.equal(u.origin,"https://api.github.com");assert.equal(u.pathname,"/user");assert.equal(o.headers.Authorization,"Bearer "+token);assert.equal(o.redirect,"error");assert.equal(o.credentials,"omit");return response({login:"example"});}),{login:"example"});
 await assert.rejects(gitGet("//evil.example/user",token),/non autorisée/);
 assert.throws(()=>normalizeToken("ghp_fake"),/granularité fine/);
});
test("GitHub repo listing paginates, deduplicates and preserves default branches",async()=>{
 const rows=Array.from({length:100},(_,i)=>({full_name:"owner/project"+i,default_branch:"main",private:false}));
 const r=await listRepos(token,async(u)=>response(u.searchParams.get("page")==="1"?rows:[{...rows[0]},{full_name:"owner/private",default_branch:"dev",private:true}]));
 assert.equal(r.repos.length,101);assert.equal(r.repos.at(-1).branch,"dev");assert.equal(r.repos.at(-1).private,true);
});
test("public project file checks identify missing files and never send a token",async()=>{
 const p={repo:"owner/example",branch:"main",journal:"journal/README.md",pilot:"ROADMAP.md",rules:"AGENTS.md"};
 const r=await checkProfile(p,"",async(u,o)=>{assert.equal(o.headers.Authorization,undefined);return u.pathname.endsWith("ROADMAP.md")?{ok:false,status:404}:response({type:"file"});});
 assert.equal(r.length,4);assert.equal(r[1].ok,false);assert.equal(r[0].ok,true);
 await assert.rejects(checkProfile({...p,journal:"../private"}),/invalides/);
});
test("failed account validation is explicit without echoing credentials",async()=>{await assert.rejects(readAccount(token,async()=>({ok:false,status:401})),/refusé ou expiré/);});
