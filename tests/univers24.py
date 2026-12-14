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
   assert p.locator('select').count()==0
   assert p.is_visible('#lead svg') == (i==1)
   p.hover('#lead')
   p.wait_for_selector('#tip',timeout=2000)
   p.keyboard.press('Escape')
   assert not p.is_visible('#tip')
   p.focus('#lead')
   p.keyboard.press('Enter')
   assert p.is_visible('#lead-more') and not p.is_visible('#hint-more')
   p.click('#hint')
   assert p.is_visible('#hint-more') and p.is_visible('#lead-more')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.click('#lead')
   assert not p.is_visible('#lead-more') and p.is_visible('#hint-more')
   p.click('#hint')
   p.focus('#cycle')
   p.keyboard.press('Enter')
   assert p.evaluate('document.activeElement.id')=='cycle'
 p.locator('#choices button').nth(1).click()
 p.click('#keep')
 p.reload()
 assert p.locator('body').get_attribute('data-mode')=='1'
 assert not errors,errors
 print('PASS',b.version)
