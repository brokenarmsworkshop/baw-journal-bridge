from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path('docs/24')
with sync_playwright() as pw:
 for b in [pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])]:
  p=b.new_page(viewport=dict(width=940,height=760))
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.route('https://bridge.test/**',lambda r:r.fulfill(path=root/r.request.url.split('/')[-1].split('?')[0]))
  p.goto('https://bridge.test/Comparaison.html')
  for t in [1350,2624,3540,4500,2624,4500]:
   p.click(f'[data-t="{t}"]',timeout=3000)
   p.wait_for_timeout(80)
   poses=[f.evaluate("['point','flame','grip','look','clasp'].map(id=>getComputedStyle(document.getElementById(id)).transform)") for f in p.frames[1:]]
   assert poses[0]==poses[1],poses
   assert not errors,errors
  assert [f.locator('canvas').count() for f in p.frames[1:]]==[0,1]
  assert p.frames[2].evaluate("document.querySelector('canvas').getContext('2d').getImageData(0,0,210,136).data.some(x=>x)")
  p.set_viewport_size(dict(width=320,height=700))
  assert p.evaluate('document.documentElement.scrollWidth<=320')
  p.emulate_media(reduced_motion='reduce')
  p.wait_for_selector('fieldset[disabled]')
  assert not errors,errors
  print(b.version,'PASS')
  b.close()
