"""Offline Firefox smoke test for the temporary laboratory extension.

Run against a local geckodriver with MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1. Use a
fresh WebDriver session. Only synthetic legacy records are written.
"""

import argparse
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import shutil
from time import sleep
from urllib.request import Request, urlopen
from urllib.error import HTTPError

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--driver", default="http://127.0.0.1:4444")
parser.add_argument("--firefox", help="Path to the Firefox binary")
parser.add_argument("--archive", type=Path, help="Install the ZIP under test")
parser.add_argument("--guest",action="store_true",help="Exercise the account-free file journey in isolation")
parser.add_argument("--audit",type=Path,help="Append control states in a synthetic offline profile. Guest mode always checks two validations.")
args = parser.parse_args()

def call(path, data=None, method=None):
    req=Request(args.driver.rstrip("/")+path, None if data is None else json.dumps(data).encode(), {"Content-Type":"application/json"}, method=method)
    try:
        with urlopen(req, timeout=30) as resp:
            return json.load(resp)["value"]
    except HTTPError as exc:
        raise RuntimeError(json.load(exc)["value"]["message"]) from None

options = {"args": ["-headless"], "prefs": {"browser.shell.checkDefaultBrowser": False}}
downloads=TemporaryDirectory()
options["prefs"].update({"browser.download.folderList":2,"browser.download.dir":downloads.name,
                         "browser.download.useDownloadDir":True,"browser.helperApps.neverAsk.saveToDisk":"text/markdown"})
if args.firefox:
    options["binary"] = args.firefox
root = call("/session", {"capabilities": {
    "alwaysMatch": {"browserName": "firefox", "moz:firefoxOptions": options}
}})
sid="/session/"+root["sessionId"]
def script(js,*args,async_=False):
    return call(sid+"/execute/"+("async" if async_ else "sync"),{"script":js,"args":list(args)})
def wait(fn):
    for _ in range(50):
        value=fn()
        if value:
            return value
        sleep(.1)
    raise AssertionError("timeout")
def registry_script(js):
    return script("""
      const done=arguments[0];
      (async()=>{"""+js+"""})().then(done,e=>done({error:String(e)}));
    """,async_=True)
def snapshot(stage):
    if not args.audit:
        return
    rows=script("""
        function visible(e){
          if(e.closest('[hidden]')||!e.getClientRects().length||getComputedStyle(e).visibility!=='visible')return false;
          for(let p=e.parentElement;p;p=p.parentElement){
            if(p.localName==='details'&&!p.open&&!p.querySelector(':scope > summary')?.contains(e))return false;
          }
          return true;
        }
        return [...document.querySelectorAll('button,a,input,select,textarea,summary')].map((e,i)=>({
          dynamic:!!e.closest('#dialogue-list'),
          label:e.id||e.dataset.tool||e.closest('details')?.id||e.localName,
          key:e.id||e.dataset.tool||e.parentElement.id+'#'+i,
          tag:e.localName,
          shown:visible(e),
          disabled:!!e.disabled,
          action:e.closest('#dialogue-list') && e.localName==='button'?e.textContent:''
        }));
    """)
    print(stage,len(rows),sum(r['shown'] for r in rows),flush=True)
    with args.audit.open('a',encoding='utf-8') as out:
        out.write(json.dumps([stage,rows],ensure_ascii=False)+'\n')
try:
    print("Firefox",root["capabilities"]["browserVersion"],flush=True)
    with TemporaryDirectory() as work:
        source = Path(__file__).resolve().parents[1] / "extension"
        archive = args.archive.resolve() if args.archive else shutil.make_archive(str(Path(work) / "bridge"), "zip", source)
        identity = call(sid + "/moz/addon/install", {"path": str(archive), "temporary": True})
    call(sid+"/moz/context",{"context":"chrome"})
    panel_url=script("return WebExtensionPolicy.getByID(arguments[0]).getURL('quest.html');",identity)
    assert script("const id=Array.from(SidebarController.sidebars.keys()).find(k=>k.includes('lab-journal-bridge')); SidebarController.show(id).then(()=>arguments[0](SidebarController.currentID===id),e=>arguments[0](String(e)));",async_=True) is True
    script("Services.io.offline=true;")
    print("PASS temporary install and native sidebar",flush=True)
    call(sid+"/moz/context",{"context":"content"})
    call(sid+"/url",{"url":panel_url})
    wait(lambda:script("return !document.getElementById('prepare').disabled && document.querySelectorAll('#dialogue-list button').length===3;"))
    assert script("return [typeof navigator.locks.request,typeof browser.storage.session.get];")==["function","function"]
    print("PASS fresh panel initialized with real extension APIs",flush=True)
    snapshot("accueil")
    first_screen=script("""
        const hidden=id=>document.getElementById(id).hidden;
        return [document.getElementById('idea-heading').textContent,
                document.getElementById('idea-fold').open,
                ...['sparkie-open','hero','dialogue-nav','listener-panel','support-fold','reading-metrics','active-quest'].map(hidden)];
    """)
    assert first_screen==["Commencer par mon idée",False,True,True,True,True,True,True,True], first_screen
    print("PASS first screen offers the idea before any chat, assistance, reading, timing or quest",flush=True)
    assert script("""
        const about=document.getElementById('bridge-about');
        const logo=about.querySelector('img');
        return !about.open && logo.complete && logo.naturalWidth>0;
    """) is True
    script("document.querySelector('#bridge-about summary').click();")
    assert script("""
        return document.getElementById('bridge-about').open && !document.getElementById('idea-fold').open
            && !document.getElementById('bridge-about-more').open && !document.getElementById('bridge-about-sources').open;
    """) is True
    script("document.querySelector('#bridge-about-more summary').click();")
    assert script("return !document.getElementById('bridge-about-sources').open;") is True
    script("document.querySelector('#bridge-about-sources summary').click();")
    assert script("""
        return [...document.querySelectorAll('#bridge-about-sources a')].every(a=>a.getClientRects().length)
            && document.querySelectorAll('#bridge-about-sources a').length===3;
    """) is True
    script("document.querySelector('#bridge-about summary').click();")
    print("PASS the Bridge logo opens the introduction without starting the idea",flush=True)
    handles=call(sid+"/window/handles")
    script("""
        document.querySelector('#idea-fold summary').click();
        const idea=document.getElementById('idea');
        idea.value='Créer une bibliothèque pour mes plantes fictives';
        idea.dispatchEvent(new Event('input',{bubbles:true}));
        document.getElementById('prepare').click();
    """)
    wait(lambda:script("return document.getElementById('preview').value.includes('plantes fictives');"))
    assert call(sid+"/window/handles")==handles
    assert script("return document.getElementById('stop').hidden;") is True
    print("PASS idea, dialogues and follow-up in visual order; local preparation opens no tab",flush=True)
    assert script("""
        const options=document.getElementById('prepare-options');
        const shown=id=>{
            const el=document.getElementById(id);
            if(el.closest('[hidden]'))return false;
            for(let parent=el.parentElement;parent;parent=parent.parentElement){
                if(parent.tagName==='DETAILS'&&!parent.open&&!parent.firstElementChild.contains(el))return false;
            }
            return el.getClientRects().length>0;
        };
        return !options.open && shown('launch') && shown('dialogue-nav') && !shown('listener-panel')
            && !shown('copy-idea-marker') && !shown('retry-active') && !shown('support-fold');
    """) is True
    print("PASS preparing the idea exposes chat options without displaying optional steps",flush=True)

    assert registry_script("""
        const core=await import(browser.runtime.getURL("quest-core.mjs"));
        const fill=new Function("location","return ("+core.fillComposer.toString()+")")(
          {origin:"https://chatgpt.com",pathname:"/",search:"",hash:""});
        const text=document.getElementById("preview").value;
        const editor=document.createElement("div");
        editor.id="prompt-textarea";
        editor.contentEditable="true";
        editor.style.minHeight="20px";
        document.body.append(editor);
        try {
            const result=fill(text);
            if(result.code!=="filled")return result.code;
            await new Promise(resolve=>setTimeout(resolve,500));
            if(fill(text,true).code!=="filled")return "lost";
            editor.textContent="Brouillon";
            return fill(text).code==="draft-exists" && editor.textContent==="Brouillon";
        } finally {editor.remove();}
    """) is True
    print("PASS Firefox contenteditable fixture retains Q-000 and protects an existing draft",flush=True)
    snapshot("preparation")
    if args.guest:
        def click(control):
            script("document.getElementById(arguments[0]).click()",control)
        def fill(control,value):
            script("""
                const el=document.getElementById(arguments[0]);
                el.value=arguments[1];
                el.dispatchEvent(new Event('input',{bubbles:true}));
                el.dispatchEvent(new Event('change',{bubbles:true}));
            """,control,value)
        def load_file(path):
            picker=script("""
                document.getElementById('idea-fold').open=true;
                document.getElementById('journey-file-fold').open=true;
                return document.getElementById('journey-file');
            """)
            call(sid+"/element/"+picker["element-6066-11e4-a52e-4f735466cecf"]+"/value",{"text":str(path)})
        def download(count):
            click("journey-export")
            return wait(lambda: sorted(Path(downloads.name).glob("*.md"),key=lambda x:x.stat().st_mtime_ns)[-1]
                        if len(list(Path(downloads.name).glob("*.md")))==count and
                        not list(Path(downloads.name).glob("*.part")) else None)
        assert script("return !document.getElementById('sparkie-local').hidden")
        click("sparkie-local-later")
        fill("guest-access","login")
        assert script("return document.getElementById('guest-limit').textContent.includes('connecter')")
        click("guest-outline")
        click("continue-local")
        click("quest-accept")
        click("quest-validate")
        assert script("return document.getElementById('feedback').textContent.includes('Complétez')")
        assert script("""
            const field=document.getElementById('cadrage'),before=field.value;
            const data=new DataTransfer();
            data.setData('text/plain','a'.repeat(30001));
            const e=new Event('paste',{cancelable:true}); Object.defineProperty(e,'clipboardData',{value:data});
            return !field.dispatchEvent(e) && field.value===before;
        """)
        print("PASS Sparkie, login refusal, local outline, unedited and oversized input guards",flush=True)
        decision="Question : où semer ? Décision : tester le balcon. Preuve attendue : une pousse."
        fill("cadrage",decision)
        click("quest-validate")
        wait(lambda:script("return document.getElementById('library-text').textContent.includes(arguments[0])",decision))
        snapshot("acquis")
        archive=download(1)
        assert decision in archive.read_text(encoding="utf-8")
        load_file(archive)
        wait(lambda:script("return document.getElementById('journey-status').textContent.includes('déjà ouvert')"))
        assert registry_script("await browser.storage.session.clear();return true;") is True
        call(sid+"/refresh",{})
        wait(lambda:script("return !document.getElementById('prepare').disabled && !document.getElementById('idea').value"))
        load_file(archive)
        wait(lambda:script("return document.getElementById('journey-status').textContent.includes('rouvert')"))
        assert script("""
            return document.getElementById('guest-map-restore').getAttribute('aria-current')==='step'
             && document.getElementById('idea').value.includes('plantes fictives')
             && document.getElementById('cadrage').value===arguments[0];
        """,decision)
        print("PASS real Markdown download, overwrite refusal and restore into empty session",flush=True)
        continued=decision+" Suite : vérifier demain."
        fill("cadrage",continued)
        wait(lambda:registry_script("return Object.values(await browser.storage.session.get(null)).some(d=>d?.cadrage?.endsWith('demain.'));") is True)
        call(sid+"/refresh",{})
        wait(lambda:script("return document.getElementById('cadrage').value===arguments[0]",continued))
        body=download(2).read_text(encoding="utf-8")
        draft=json.loads(body.split('```bjb-parcours-v1\n')[-1].splitlines()[0])
        assert draft["quest"]["artifact"]==decision and draft["cadrage"]==continued
        assert sum(e["state"]=="validated" for e in draft["quest"]["history"])==1
        assert registry_script("return !(await browser.permissions.contains({origins:['https://chatgpt.com/*']})) && !(await browser.permissions.contains({permissions:['tabs']}));") is True
        assert script("return document.getElementById('stop').hidden && !document.getElementById('persist-idea').checked")
        print("PASS continued draft after reload, one intact reviewed copy, no optional grants or observation",flush=True)
        if args.audit:
            snapshot("reprise")
        script("document.getElementById('archive-fold').open=true")
        click("quest-reopen")
        fill("cadrage","Acquis indépendant B")
        click("quest-validate")
        final=download(3).read_text(encoding="utf-8")
        saved=json.loads(final.split('```bjb-parcours-v1\n')[-1].splitlines()[0])
        if (saved["quest"].get("previousArtifacts") != [decision]
            or saved["quest"]["artifact"] != "Acquis indépendant B"
            or saved["cadrage"] != "Acquis indépendant B"
            or saved["quest"]["state"] != "validated"):
            raise AssertionError("R13: lost or altered reviewed content after revalidation")
        print("PASS R13 reviewed versions preserved after revalidation",flush=True)
        if args.audit:
            window=registry_script("return (await browser.windows.getCurrent()).id;")
            for dest,stage in [("discovery.html?window="+str(window)+"#library","bibliotheque"),
                               ("popup.html?view=git","git"),("popup.html?view=ia","ia")]:
                call(sid+"/url",{"url":panel_url.replace("quest.html",dest)})
                sleep(.5)
                snapshot(stage)
                if stage=="bibliotheque":
                    print("Library header",script("return document.querySelector('header small').textContent"))
        raise SystemExit(0)

    assert registry_script("""
        const key='questDialogueRegistryV1';
        await browser.storage.session.clear();
        await browser.storage.local.set({questPersistentIdea:{boundPath:'/c/fixture-idea',idea:'Fixture',dialogueTitle:'Idée synthétique'},questSupportRoute:'https://chatgpt.com/c/fixture-support'});
        await browser.storage.local.remove(key);
        return true;
    """) is True
    call(sid+"/refresh",{})
    wait(lambda:script("return document.querySelectorAll('#dialogue-list .dialogue-entry').length===2 && [...document.querySelectorAll('#dialogue-list button')].filter(e=>e.textContent==='Ouvrir ce chat').length===2;"))
    migrated=registry_script("""
        const key='questDialogueRegistryV1';
        const data=(await browser.storage.local.get(key))[key];
        return data.entries.map(e=>[e.role,Boolean(e.fiche)]);
    """)
    assert migrated==[["support",False],["idea",True]], migrated
    snapshot("migration")
    print("PASS legacy migration in real storage and visible associations",flush=True)
    script("document.getElementById('listener-shortcut').click();")
    assert script("""
        const shown=id=>{
            const el=document.getElementById(id);
            if(el.closest('[hidden]'))return false;
            for(let parent=el.parentElement;parent;parent=parent.parentElement){
                if(parent.tagName==='DETAILS'&&!parent.open&&!parent.firstElementChild.contains(el))return false;
            }
            return el.getClientRects().length>0;
        };
        return shown('listener-state') && !shown('reading-metrics') && !shown('stop')
            && document.getElementById('listener-shortcut').getAttribute('aria-expanded')==='true';
    """) is True
    script("document.getElementById('listener-close').click();")
    assert script("return document.getElementById('listener-panel').hidden;") is True
    print("PASS reading opens on demand and closing its panel leaves timing disabled",flush=True)
    assert script("return document.getElementById('hero').hidden && !document.getElementById('sparkie-open').hidden;") is True
    script("document.getElementById('sparkie-open').click();")
    assert script("return !document.getElementById('hero').hidden && !document.getElementById('spark-notice').hidden;") is True
    script("document.getElementById('sparkie-open').click();")
    assert script("return document.getElementById('hero').hidden;") is True
    print("PASS Sparkie speaks only after the user opens it and can be dismissed",flush=True)
    assert registry_script("await browser.storage.session.clear();return true;") is True
    call(sid+"/refresh",{})
    wait(lambda:script("return [...document.querySelectorAll('#dialogue-list button')].filter(e=>e.textContent==='Ouvrir ce chat').length===2;"))
    print("PASS both routes survived panel reload with empty session store",flush=True)
    assert script("""
        return [...document.querySelectorAll('#dialogue-list .dialogue-entry')].every(row=>{
            const button=row.querySelector(':scope > button');
            const details=row.querySelector(':scope > details');
            return button.textContent==='Ouvrir ce chat' && details.firstElementChild.textContent==='Gérer l’association'
                && details.children[1].textContent==='Déconnecter ce chat';
        });
    """) is True
    print("PASS both associated cards expose identically placed shared commands",flush=True)
    old=call(sid+"/window")
    before=call(sid+"/window/handles")
    script("const rows=[...document.querySelectorAll('#dialogue-list .dialogue-entry')]; rows.find(e=>e.querySelector('strong').textContent.includes('Assistance')).querySelector('button').click();")
    wait(lambda:len(call(sid+"/window/handles"))==len(before)+1)
    target=next(handle for handle in call(sid+"/window/handles") if handle not in before)
    call(sid+"/window",{"handle":target})
    current = wait(lambda: (url if (url := call(sid+"/url")) != "about:blank" else None))
    # On a deliberately offline browser, Firefox still exposes the requested URL.
    assert current=="https://chatgpt.com/c/fixture-support",current
    print("PASS Retrouver opened only the exact stored route (offline)",flush=True)
    call(sid+"/window",{"handle":old})
    script("""
        const support=[...document.querySelectorAll('#dialogue-list .dialogue-entry')].find(
          row=>row.querySelector('strong').textContent.includes('Assistance'));
        support.querySelector(':scope > button').click();
    """)
    wait(lambda:script("return document.getElementById('dialogue-action-status').textContent.includes('Firefox masque');"))
    assert len(call(sid+"/window/handles"))==len(before)+1
    print("PASS without URL access, finding a dialogue cannot create a duplicate tab",flush=True)
    script("""const rows=[...document.querySelectorAll('#dialogue-list .dialogue-entry')];
        rows.find(e=>e.querySelector('strong').textContent.includes('Assistance')).querySelector('details button').click();""")
    wait(lambda:script("return [...document.querySelectorAll('#dialogue-list button')].some(e=>e.textContent==='Créer une assistance');"))
    assert registry_script("return (await browser.storage.local.get('questDialogueRegistryV1')).questDialogueRegistryV1.entries.map(e=>e.role);")==["idea"]
    assert len(call(sid+"/window/handles"))==len(before)+1
    print("PASS unlink updates real UI and storage without navigating",flush=True)
    assert registry_script("""
        return !await browser.permissions.contains({origins:['https://chatgpt.com/*']});
    """) is True
    print("PASS fresh install has no ChatGPT host grant",flush=True)
    call(sid+"/window",{"handle":target})
    call(sid+"/window",method="DELETE")
    call(sid+"/window",{"handle":old})

    assert registry_script("""
      const mod=await import(browser.runtime.getURL("tool-access.mjs"));
      const core=await import(browser.runtime.getURL("quest-core.mjs"));
      const expected=core.buildPrompt("Fixture",{identity:"0123456789ab",title:"Fixture"});
      const marker=mod.preparedIdeaMarker(expected);
      const root=document.createElement("section");
      document.body.append(root);
      function user(text,tag="div"){
        const turn=document.createElement("div"),node=document.createElement(tag);
        turn.dataset.messageAuthorRole="user";node.textContent=text;turn.append(node);root.append(turn);
      }
      user("Premier message synthétique");
      const path="/g/fixture-project/c/fixture-idea";
      const probe=new Function("location","document","return ("+mod.inspectIdeaOpening.toString()+")")(
       {origin:"https://chatgpt.com",pathname:path},{
        querySelectorAll:selector=>root.querySelectorAll(selector),createRange:()=>document.createRange()
       });
      user(marker,"blockquote");
      const quoteRejected=probe(expected,false,"https://chatgpt.com"+path)===null;
      user(marker);
      const laterAccepted=probe(expected,false,"https://chatgpt.com"+path)?.later===true;
      user(marker.replace("0123456789ab","123456789abc"));
      root.lastElementChild.removeAttribute("data-message-author-role");
      root.lastElementChild.dataset.turn="user";
      const conflictRejected=probe(expected,false,"https://chatgpt.com"+path)===null;
      root.replaceChildren();
      const legacy=core.buildPrompt("Fixture");
      user(legacy);
      const code=document.createElement("pre");
      code.textContent="Exemple de code";
      root.firstElementChild.append(code);
      const legacyAccepted=probe("",true,"https://chatgpt.com"+path)?.initial.includes("Exemple de code");
      root.firstElementChild.prepend(code);
      const quotedOpeningRejected=probe("",true,"https://chatgpt.com"+path)===null;
      root.remove();
      return quoteRejected&&laterAccepted&&conflictRejected&&legacyAccepted&&quotedOpeningRejected;
    """) is True
    print("PASS real Firefox DOM fixture covers legacy markup, mixed role attributes and a dedicated later marker",flush=True)

    assert registry_script("""
      const key="questDialogueRegistryV1";
      const data=(await browser.storage.local.get(key))[key];
      const route="https://chatgpt.com/g/fixture-project/c/fixture-idea";
      data.entries[0].route=route;
      await browser.storage.local.set({[key]:data,questPersistentIdea:{boundPath:new URL(route).pathname}});
      return true;
    """) is True
    call(sid+"/refresh",{})
    wait(lambda:script("return [...document.querySelectorAll('#dialogue-list button')].some(e=>e.textContent==='Retirer le contenu de la fiche');"))
    before=call(sid+"/window/handles")
    script("document.querySelector('#dialogue-list button').click();")
    wait(lambda:len(call(sid+"/window/handles"))==len(before)+1)
    target=next(handle for handle in call(sid+"/window/handles") if handle not in before)
    call(sid+"/window",{"handle":target})
    current = wait(lambda: (url if (url := call(sid+"/url")) != "about:blank" else None))
    assert current=="https://chatgpt.com/g/fixture-project/c/fixture-idea",current
    print("PASS offline Firefox navigation preserves the confirmed project address",flush=True)

    call(sid+"/window",{"handle":old})
    second=call(sid+"/window/new",{"type":"window"})["handle"]
    call(sid+"/window",{"handle":second})
    call(sid+"/url",{"url":panel_url})
    wait(lambda:script("return document.getElementById('persist-idea').checked;"))
    call(sid+"/window",{"handle":old})
    script("""const f=document.getElementById('idea'); f.value='Modification A'; f.dispatchEvent(new Event('input',{bubbles:true}));""")
    wait(lambda:registry_script("""
      const key="questDialogueRegistryV1";
      return (await browser.storage.local.get(key))[key].entries[0].fiche.current==="Modification A";
    """))
    call(sid+"/window",{"handle":second})
    script("""const f=document.getElementById('idea'); f.value='Modification B'; f.dispatchEvent(new Event('input',{bubbles:true}));""")
    wait(lambda:script("return document.getElementById('draft-state').textContent.includes('Conflit');"))
    call(sid+"/refresh",{})
    wait(lambda:script("""return document.getElementById('idea').value==='Modification B' &&
      document.getElementById('draft-state').textContent.includes('Conflit');"""))
    assert registry_script("""
      const key="questDialogueRegistryV1";
      return (await browser.storage.local.get(key))[key].entries[0].fiche.current==="Modification A";
    """) is True
    print("PASS conflicting edits keep both the saved value and the local draft after panel reload",flush=True)
    call(sid+"/window",{"handle":old})
    script("""[...document.querySelectorAll('#dialogue-list button')].find(e=>e.textContent==='Retirer le contenu de la fiche').click();""")
    wait(lambda:registry_script("""
      const data=await browser.storage.local.get(["questDialogueRegistryV1","questPersistentIdea"]);
      return data.questDialogueRegistryV1.entries.length===1&&
       !data.questDialogueRegistryV1.entries[0].fiche&&data.questPersistentIdea==null;
    """))
    call(sid+"/window",{"handle":second})
    wait(lambda:script("return !document.getElementById('persist-idea').checked;"))
    call(sid+"/refresh",{})
    wait(lambda:script("return !document.getElementById('prepare').disabled;"))
    assert script("return !document.getElementById('persist-idea').checked;")
    print("PASS withdrawal propagates between Firefox windows and survives panel reload",flush=True)

finally:
    call(sid,method="DELETE")
    downloads.cleanup()
