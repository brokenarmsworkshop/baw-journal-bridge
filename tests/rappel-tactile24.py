from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=360,height=660),is_mobile=True,has_touch=True)
 p.set_content(Path('docs/24/Rencontre.html').read_text())
 p.tap('#skip')
 box=p.locator('#cycle').bounding_box()
 c=p.context.new_cdp_session(p)
 c.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=box['x']+20,y=box['y']+20)]))
 p.wait_for_timeout(3200)
 c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
 p.wait_for_timeout(150)
 print(p.evaluate('[mode,welcome.hidden,actor.classList.contains("out")]'))
 assert p.evaluate('mode===1 && !welcome.hidden')
