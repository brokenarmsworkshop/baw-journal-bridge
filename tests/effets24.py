from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 for b in [pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])]:
  p=b.new_page(viewport=dict(width=320,height=660))
  errs=[]
  p.on('pageerror',lambda e:errs.append(str(e)))
  p.on('request',lambda r:errs.append(r.url[:65]) if r.url.startswith('http') and '127.0.0.1' not in r.url else None)
  p.set_content(__import__('pathlib').Path('docs/24/Rencontre.html').read_text())
  p.set_default_timeout(2500)
  p.click('#skip');p.click('#review')
  pixels="()=>document.querySelector('canvas').getContext('2d').getImageData(0,0,210,112).data.some(x=>x)"
  p.wait_for_function(pixels)
  p.wait_for_timeout(710)
  assert p.evaluate(pixels)
  assert p.evaluate('document.documentElement.scrollWidth<=320')
  p.click('#skip');p.wait_for_timeout(100)
  assert not p.evaluate(pixels)
  p.click('#review')
  p.wait_for_function('successes===1',timeout=11000)
  p.click('#question')
  p.wait_for_timeout(1050)
  assert p.is_visible('#secret')
  p.click('#question')
  p.click('#cycle')
  p.wait_for_timeout(600)
  assert p.evaluate(pixels)
  p.wait_for_timeout(850)
  assert not p.evaluate(pixels)
  p.emulate_media(reduced_motion='reduce')
  p.click('#review');p.click('#review');p.wait_for_timeout(350)
  assert not p.evaluate(pixels)
  assert not errs,errs
  print(b.version,'PASS')
  b.close()
