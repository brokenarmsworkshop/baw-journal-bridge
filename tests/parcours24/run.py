from pathlib import Path
import csv,sys,json,time
from playwright.sync_api import sync_playwright
base=Path(__file__).parent
kind,engine=sys.argv[1:3]
if kind=='catalogue':
 rows=list(csv.reader(open('docs/24/filters/projets-bridge.csv',encoding='utf-8-sig'),delimiter=';'))[1:]
 cases=[dict(id=str(n),idea='Je voudrais réaliser ce projet : '+r[2],target=dict(domain=r[1],what=r[2]),query={}) for n,r in enumerate(rows,1)]
else:cases=json.loads((base/(kind+'.json')).read_text())
if len(sys.argv)>3:
 cases=[case for case in cases if case.get('group')==sys.argv[3]]
 assert cases,'Groupe inconnu'
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 b=pw.firefox.launch() if engine=='firefox' else pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
 p.goto('https://bridge.test/')
 p.click('#directIdea')
 driver=(base/'drive.js').read_text()
 for case in cases:
  runs=[p.evaluate(driver,dict(case,mode=i)) for i in [0,1]]
  assert not errors,errors[:1]
  print(json.dumps(dict(**case,runs=runs,browser=b.version),ensure_ascii=False),flush=True)
 b.close()
