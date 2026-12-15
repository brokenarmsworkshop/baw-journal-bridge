from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path('docs/24/Rencontre.html').read_text()
with sync_playwright() as pw:
 for b in (pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])):
  p=b.new_page()
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
  for i,width in enumerate([320,360,900]):
   p.set_viewport_size(dict(width=width,height=720))
   p.goto('https://bridge.test/?test='+str(i)+'#rencontre')
   for host in ['anchor','welcome','anchor','choices']:
    p.click('#next',timeout=4000)
    assert p.evaluate('actor.parentNode.id')==host
    if host=='choices':
     assert p.locator('#sparkPassage i').count()==32
     if i==1:p.wait_for_function("!document.querySelector('#sparkPassage')",timeout=3500)
   distance=p.evaluate("""i=>{
    if(i===1)byId('next').click();else buttons[i].click();
    const flight=byId('flame').getAnimations().at(-1);
    flight.pause();flight.currentTime=flight.effect.getTiming().duration-1;
    const rect=buttons[i].querySelector('img').getBoundingClientRect();
    const m=byId('flame').getScreenCTM();
    flight.play();
    return Math.hypot(m.e-rect.left-rect.width/2,m.f-rect.top-rect.height/2);
   }""",i)
   assert distance<2,(i,distance)
   p.wait_for_function("actor.parentNode===anchor&&!actor.classList.contains('out')",timeout=3000)
   assert p.evaluate('mode===%d && stage===5 && saved===null && document.documentElement.scrollWidth<=innerWidth'%i)
   assert p.evaluate("!document.querySelector('#sparkPassage') && byId('speech').textContent.includes('à tout moment') && byId('intro').textContent.includes(names[mode])")
   assert not errors,errors
   print(b.version,width,'PASS',flush=True)
  b.close()
