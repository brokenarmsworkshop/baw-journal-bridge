"""Contrôle du décor avec horloge et tirages déterministes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.firefox.launch()
 p=b.new_page(viewport={'width':400,'height':920},reduced_motion='no-preference')
 p.goto((root/'prologue/index.html').as_uri())
 p.click('#cycle')
 sky=p.locator('#sky.awake')
 sky.wait_for()
 def capture(name):
  sky.screenshot(path=str(root/f'docs/24/scene-{name}.png'))
 def seek(ms):
  p.evaluate('ms=>effects.forEach(a=>a.currentTime=ms)',ms)
 def visible(selector):
  return p.locator(selector).evaluate('e=>Number(getComputedStyle(e).opacity)>.1')
 def inspect(id,ms):
  p.evaluate("""id=>{
    const el=document.getElementById(id);
    el.classList.add('playing');
    window.effects=el.getAnimations({subtree:true});
    effects.forEach(a=>a.pause());
  }""",id)
  seek(ms)
 def clear(id):
  p.evaluate("id=>document.getElementById(id).classList.remove('playing')",id)
 inspect('rabbit',0)
 for t,gaze,shape in [(0,False,False),(600,True,False),(2500,True,True),(4300,True,False),(5100,False,False)]:
  seek(t)
  assert visible('#rabbit .gaze')==gaze and visible('#rabbit .shape')==shape
  if shape:capture('rabbit')
 clear('rabbit')
 for name,ms,file in [('leavesEyes',1000,'feuillage'),('canopyEyes',1000,'hauteur'),('reflection',3300,183300),('butterfly',1200,301200)]:
  inspect(name,ms)
  assert visible('#'+name)
  capture(file)
  clear(name)
 p.evaluate('window.luck=.5; window.calls=0; Math.random=()=>{calls++;return luck}')
 p.locator('#water').hover()
 p.evaluate('calls=0')
 p.locator('#water').hover(position={'x':170,'y':20})
 assert p.evaluate('calls')==0,p.evaluate('calls')
 p.mouse.move(200,20)
 assert not p.locator('.leaping,.fishing').count() and p.evaluate('calls')==1
 for name in ['rabbit']:
  zone=p.locator(f'[data-hideout="{name}"]')
  p.evaluate('luck=.5')
  zone.hover()
  assert not p.locator('#'+name).evaluate("e=>e.getAnimations({subtree:true}).some(a=>a.playState==='running')")
  p.mouse.move(200,20)
  p.evaluate('luck=.1')
  zone.hover()
  assert p.locator('#'+name).evaluate("e=>e.getAnimations({subtree:true}).some(a=>a.playState==='running')")
  p.evaluate('busy.getAnimations({subtree:true}).forEach(a=>a.finish())')
  p.wait_for_function('busy===null')
  p.evaluate('availableAt=0')
 p.hover('#water')
 p.wait_for_timeout(300)
 capture('halo')
 p.mouse.move(200,20)
 p.evaluate("window.effects=document.querySelector('#jump').getAnimations({subtree:true});effects.forEach(a=>a.pause())")
 assert p.evaluate('effects.length')==3
 for ms in [85,340,595,1000]:
  seek(ms)
  capture(60000+ms)
 p.click('#lead')
 assert not p.locator('#sparkie,#owl,#squirrel').count()
 assert p.is_visible('#lead-more')
 p.click('#cycle')
 p.emulate_media(reduced_motion='reduce')
 p.locator('#choices button').nth(1).click()
 sky=p.locator('#sky')
 sky.wait_for()
 assert not sky.evaluate("e=>e.getAnimations({subtree:true}).length")
 print('PASS scène')
