"""PLAYWRIGHT_BROWSERS_PATH=... python tests/univers24.py"""
from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.firefox.launch()
 p=b.new_page(reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(e))
 p.on('request',lambda r: errors.append(r.url) if r.url.startswith('http') else None)
 p.goto((root/'prologue/index.html').as_uri())
 for width in [320,400,760]:
  p.set_viewport_size({'width':width,'height':900})
  for i in range(3):
   assert p.locator('body').get_attribute('data-mode')==str(i)
   if width==400:
    p.reload()
    p.locator("#choices button").nth(i).click()
    p.screenshot(path=str(root/f'docs/24/{i}.png'),full_page=True)
   p.click('#prefs')
   for lang in range(3):
    for level in range(2):
     p.select_option('#world',index=i)
     p.select_option('#language',index=lang)
     p.select_option('#level',index=level)
     assert p.is_visible('#extra')==bool(level)
     assert p.is_visible('#warning')==(lang==1)
     assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
     assert p.locator('[aria-pressed=true]').count()==1
   p.keyboard.press('Escape')
   assert p.evaluate('document.activeElement.id')=='prefs'
   p.select_option('#language',index=0,force=True)
   p.select_option('#level',index=0,force=True)
   p.focus('#cycle')
   p.keyboard.press('Enter')
   assert p.evaluate('document.activeElement.id')=='cycle'
 p.locator('#choices button').nth(1).click()
 p.click('#keep')
 p.reload()
 assert p.locator('body').get_attribute('data-mode')=='1'
 assert not errors,errors
 print('PASS',b.version)
