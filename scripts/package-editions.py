"""Build two unsigned temporary Firefox extension ZIPs from the current checkout."""
import json, pathlib, zipfile
root=pathlib.Path(__file__).resolve().parents[1]
src=root/"extension"
manifest=json.loads((src/"manifest.json").read_text())
out=root/"dist";out.mkdir(exist_ok=True)
for lab in (False,True):
    m=json.loads(json.dumps(manifest))
    edition="laboratoire" if lab else "standard"
    if lab:
        m["name"]+=" — Laboratoire"
        m["browser_specific_settings"]["gecko"]["id"]="lab-journal-bridge@broken-arms-workshop.fr"
        m["sidebar_action"]["default_title"]+=" — Laboratoire"
    with zipfile.ZipFile(out/f"BAW-Journal-Bridge-{m['version']}-{edition}.zip","w",zipfile.ZIP_DEFLATED) as z:
        for p in sorted(src.rglob("*")):
            if p.is_file() and p.name!="manifest.json": z.write(p,p.relative_to(src))
        z.writestr("manifest.json",json.dumps(m,ensure_ascii=False,indent=2))
    print(edition,m["browser_specific_settings"]["gecko"]["id"])
