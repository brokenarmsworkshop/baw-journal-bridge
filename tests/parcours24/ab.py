"""Depuis la racine, ab.py A ou ab.py B. Sortie JSONL, un cas par ligne."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).parent
version=sys.argv[1]
assert version in ('A','B')
html=Path('docs/24/Rencontre.html').read_text()
assert html.count('const associationsActives=true;')==1
if version=='A':
    html=html.replace('const associationsActives=true;', 'const associationsActives=false;')
driver=(base/'drive.js').read_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=browser.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
    p.goto('https://bridge.test/')
    p.click('#directIdea')
    p.evaluate("document.addEventListener('click',()=>window.nClicks++,true)")
    for lot in (sys.argv[2:] or ['innovation','libres']):
        for row in json.loads((base/(lot+'.json')).read_text()):
            runs=[]
            for mode in [0,1]:
                p.evaluate('window.nClicks=0')
                r=p.evaluate(driver,dict(row,mode=mode))
                r['clicks']=p.evaluate('window.nClicks')
                runs.append(r)
                assert not errors,errors
            print(json.dumps(dict(**row,lot=lot,runs=runs),ensure_ascii=False),flush=True)
    browser.close()
