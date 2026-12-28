"""Repasser sur l’eau pendant un saut et vérifier la reprise après la dernière ride."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else (Path(__file__).resolve().parents[1]/'docs/24/Simulation.html').as_uri()
with sync_playwright() as pw:
 b=pw.firefox.launch()
 p=b.new_page(viewport={'width':400,'height':820},reduced_motion='no-preference')
 p.goto(url)
 p.wait_for_selector('#sky.awake')
 assert not p.locator('nav,button[data-id]').count()
 p.evaluate("""window.draws=0; Math.random=()=>{draws++;return 0};
 window.ends=[];jump.addEventListener('animationend',e=>ends.push(e.animationName))""")
 water=p.locator('#water')
 water.hover()
 p.mouse.move(200,20)
 assert p.locator('#jump.leaping').count()
 p.evaluate("window.startJump=jump.getAttribute('transform');window.first=draws")
 for x in [125,270]:
  water.hover(position={'x':x,'y':20})
  p.mouse.move(200,20)
  assert p.evaluate("jump.getAttribute('transform')===startJump && draws===first && !scene.classList.contains('fishing')")
 p.wait_for_function("!jump.classList.contains('leaping')",timeout=3500)
 assert p.evaluate("ends")==['leap','ripple','ripple']
 water.hover()
 assert not p.locator('#sky.fishing').count()
 p.mouse.move(200,20)
 p.wait_for_function("busy===null")
 t=p.evaluate('performance.now()')
 p.wait_for_selector('#rabbit.playing',state='attached',timeout=20000)
 assert p.evaluate('performance.now()')-t>14500
 water.hover()
 assert not p.locator('#sky.fishing').count()
 p.mouse.move(200,20)
 p.wait_for_function('busy===null')
 p.wait_for_function('freeScene()',timeout=17000)
 water.hover()
 assert p.locator('#sky.fishing').count()
 print('PASS retour sur eau')
