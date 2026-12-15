"""Planche autonome et pose de balayage, sans serveur externe."""
from pathlib import Path
from playwright.sync_api import sync_playwright
docs=Path(__file__).resolve().parents[1]/'docs/24'
with sync_playwright() as pw:
 for b in (pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])):
  p=b.new_page(viewport=dict(width=320,height=660),reduced_motion='reduce')
  p.set_default_timeout(3500)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=(docs/r.request.url.split('/')[-1]).read_text(),content_type='text/html'))
  p.goto('https://bridge.test/Gestes.html')
  assert p.locator('nav button').count()==12
  for i in range(12):
   p.locator('nav button').nth(i).click()
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth && !raf")
   assert p.is_visible('#power')==(i in [7,8])
   assert p.evaluate("['lh','rh'].every(id=>document.querySelector($(id).getAttribute('href')))")
   if i==7:
    assert p.evaluate("getComputedStyle($('body')).opacity==='0' && $('look').getBoundingClientRect().width>0")
    for value in [0,50,100]:
     p.evaluate("v=>{$('force').value=v;$('force').oninput()}",value)
     assert float(p.get_attribute('#body','opacity'))==1-value/100
  p.click('#size')
  assert p.locator('#stage').bounding_box()['width']==240
  p.emulate_media(reduced_motion='no-preference')
  p.click('#replay')
  p.wait_for_function('t>.02')
  p.click('#pause')
  assert p.evaluate('!raf')
  p.click('a[href$="#balayage"]')
  p.wait_for_function('!folded.hidden',timeout=8000)
  p.evaluate("window.moves=document.getAnimations().filter(a=>a.effect.getTiming().duration===4550);moves.forEach(a=>a.pause())")
  for n in [45,54,64,69,94]:
   p.evaluate('n=>moves.forEach(a=>a.currentTime=n*45.5)',n)
   assert p.evaluate("getComputedStyle(byId('palmPose')).opacity")==('1' if n<80 else '0')
  p.click('#skip')
  assert p.evaluate('folded.hidden && !actor.classList.contains("out")')
  assert not errors,errors
  print(b.version,'PASS')
  b.close()
