import argparse
import json
from pathlib import Path
from time import sleep
from urllib.request import Request, urlopen
from urllib.error import HTTPError

parser = argparse.ArgumentParser(description="Firefox Linux et geckodriver, profil temporaire")
parser.add_argument("--driver", default="http://127.0.0.1:4444")
parser.add_argument("--firefox", help="Path to the Firefox binary")
parser.add_argument("--archive", required=True, type=Path, help="Install the ZIP under test")
args = parser.parse_args()

def call(path, data=None, method=None):
    req=Request(args.driver.rstrip("/")+path, None if data is None else json.dumps(data).encode(), {"Content-Type":"application/json"}, method=method)
    try:
        with urlopen(req, timeout=30) as resp:
            return json.load(resp)["value"]
    except HTTPError as exc:
        raise RuntimeError(json.load(exc)["value"]["message"]) from None

options = {"args": ["-headless"], "prefs": {"browser.shell.checkDefaultBrowser": False}}
if args.firefox:
    options["binary"] = args.firefox
root = call("/session", {"capabilities": {
    "alwaysMatch": {"browserName": "firefox", "moz:firefoxOptions": options}
}})
sid="/session/"+root["sessionId"]
def script(js,*args,async_=False):
    return call(sid+"/execute/"+("async" if async_ else "sync"),{"script":js,"args":list(args)})
def wait(fn):
    for _ in range(50):
        value=fn()
        if value:
            return value
        sleep(.1)
    raise AssertionError("Délai dépassé")
try:
 identity=call(sid+'/moz/addon/install',{'path':str(args.archive.resolve()),'temporary':True})
 call(sid+'/moz/context',{'context':'chrome'})
 panel=script("return WebExtensionPolicy.getByID(arguments[0]).getURL('index.html')",identity)
 sleep(2)
 def activate():
    elem=wait(lambda:script("""return document.querySelector('[id*="univers24"][id$="browser-action"] .unified-extensions-item-action-button')"""))
    call(sid+"/element/"+next(iter(elem.values()))+"/click",{})
 activate()
 wait(lambda:script("return SidebarController.isOpen && SidebarController.currentID.includes('univers24')"))
 print('native open')
 activate()
 wait(lambda:script('return !SidebarController.isOpen'))
 print('native close')
 call(sid+'/moz/context',{'context':'content'})
 call(sid+'/url',{'url':panel})
 assert script("document.querySelector('#cycle').click();document.querySelector('#keep').click();return document.body.dataset.mode")=='1'
 call(sid+'/refresh',{})
 assert script("return document.body.dataset.mode")=='1'
 print('PASS')
finally:call(sid,None,'DELETE')
