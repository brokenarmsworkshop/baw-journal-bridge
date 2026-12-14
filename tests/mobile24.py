"""Tester le fichier HTML autonome donné en argument."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(320,568),(360,800),(390,844),(430,932),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),is_mobile=True,has_touch=True)
  p.route("https://bridge.test/**",lambda r:r.fulfill(body=Path(sys.argv[1]).read_text(),content_type="text/html"))
  p.goto("https://bridge.test/")
  for i in [1,2,0]:
   p.tap('#cycle')
   assert p.locator('select').count()==0
   assert p.locator('body').get_attribute('data-mode')==str(i)
   p.tap('#lead')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert p.evaluate('Array.from(document.querySelectorAll("button,select,summary")).every(e=>e.offsetHeight>=48)')
   p.tap('#lead')
   p.locator('#choices button').nth(i).tap()
   p.tap('#keep')
   p.reload()
   assert p.locator('body').get_attribute('data-mode')==str(i)
  p.close()
  print('PASS',w,h)
