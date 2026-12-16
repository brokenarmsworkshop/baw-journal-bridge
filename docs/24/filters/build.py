from pathlib import Path
import json
root=Path(__file__).resolve().parent
page=root.parent/'Rencontre.html'
s=page.read_text()
a,b='/* filters:start */','/* filters:end */'
data=json.loads((root/'catalogue.json').read_text())
bundle='const catalogue='+json.dumps(data,ensure_ascii=False).replace('<','\\u003c')+';\n'+(root/'filters.js').read_text()
page.write_text(s[:s.index(a)+len(a)]+'\n'+bundle+s[s.index(b):])
s=page.read_text()
a,b='/* audit:start */','/* audit:end */'
audit=(root/'audit.js').read_text()
page.write_text(s[:s.index(a)+len(a)]+'\n'+audit+s[s.index(b):])
