"""Scénarios synthétiques sans GPU identifié, sans réseau ni préférence persistée."""
from pathlib import Path
from playwright.sync_api import sync_playwright
html=(Path(__file__).resolve().parents[1]/'docs/24/Rencontre.html').read_text()
cases={
 'natif':'',
 'absent':'HTMLCanvasElement.prototype.getContext=()=>null',
 'tuile':'''const orig=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(...args){return this.width===64?null:orig.apply(this,args)}''',
 'perte':'',
 'lent':'''const draw=CanvasRenderingContext2D.prototype.drawImage;
 let prev=-1; CanvasRenderingContext2D.prototype.drawImage=function(...args){
 if(prev!==document.timeline.currentTime){prev=document.timeline.currentTime;const t=performance.now();while(performance.now()-t<11){}}
 return draw.apply(this,args)}'''
}
with sync_playwright() as pw:
 for b in (pw.firefox.launch(),pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])):
  for case,setup in cases.items():
   p=b.new_page(viewport=dict(width=360,height=660))
   errors=[]
   p.on('pageerror',lambda e: errors.append(str(e)))
   p.set_default_timeout(4000)
   p.route('https://bridge.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
   p.add_init_script(setup)
   p.goto('https://bridge.test/#'+case)
   p.click('#skip');p.click('#review')
   if case=='perte':
    p.evaluate("document.querySelector('canvas').dispatchEvent(new Event('contextlost'))")
   p.wait_for_function('!window.sparkFX')
   assert not p.locator('canvas').count()
   assert p.evaluate("byId('rippleA').getAnimations().length>0 && byId('flame').getAnimations().length>0")
   p.emulate_media(reduced_motion='reduce')
   p.wait_for_function("!actor.classList.contains('out')")
   p.click('#cycle')
   assert p.evaluate('mode===2')
   p.click('#keep')
   p.wait_for_function('saved===2')
   p.emulate_media(reduced_motion='no-preference')
   p.click('#review')
   p.wait_for_selector('#actor.out')
   p.click('#skip')
   p.wait_for_function('!actor.getAnimations({subtree:true}).length')
   assert not errors,errors
   print(b.version,case,'PASS',flush=True)
   p.close()
  b.close()
