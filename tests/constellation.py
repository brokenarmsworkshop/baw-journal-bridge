"""Run with Playwright Firefox. Optional argument: unpacked lab directory."""
import sys, os
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(sys.argv[1] if len(sys.argv)>1 else "lab/constellation")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ["CHROMIUM"]) if os.getenv("CHROMIUM") else pw.firefox.launch(timeout=30000)
    print(browser.version)
    page = browser.new_page(offline=False)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    for width, reduced in [(940,False),(320,False),(320,True)]:
        page.set_viewport_size({"width":width,"height":1080})
        page.emulate_media(reduced_motion="reduce" if reduced else "no-preference")
        page.goto(sys.argv[1] if len(sys.argv)>1 and sys.argv[1].startswith("http://127.0.0.1") else (root.resolve()/"index.html").as_uri())
        page.wait_for_timeout(300)
        assert not errors,errors
        assert page.locator("nav button").count()==3
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        position = page.evaluate("map.$id('light').renderedPosition()")
        page.locator("#map").click(position=position)
        assert "trois heures" in page.inner_text("#note")
        page.locator("#reset").click()
        page.locator("#idea").press("Enter")
        assert "balcon" in page.inner_text("#note")
        if width==940: page.screenshot(path="avant.png")
        page.locator("#discover").press("Enter")
        assert page.locator("#mint:focus").count()==1
        assert page.locator("i").count()==(0 if reduced else 12)
        assert page.evaluate("map.edges().length===3")
        assert page.evaluate("map.$('node:selected').length===1")
        page.wait_for_timeout(850)
        assert not page.locator("i").count()
        page.screenshot(path=f"apres-{width}.png")
        page.locator("#pot").press("Enter")
        assert "Mesure" in page.inner_text("#note")
        page.reload()
        assert page.locator("nav button").count()==3
        assert not errors,errors
    browser.close()
