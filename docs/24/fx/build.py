from pathlib import Path
import subprocess
subprocess.run(['node_modules/.bin/esbuild','magic.js','--bundle','--minify','--outfile=fx.js'],check=True)
d=Path('..')
s=(d/'Rencontre.html').read_text()
if '<!-- magic:start -->' in s:
 s=s[:s.index('<!-- magic:start -->')]+s[s.index('<!-- magic:end -->')+len('<!-- magic:end -->'):]
else:
 s=s.replace('function resetActor(){','function resetActor(){\n window.sparkFX?.clear();').replace(' light(850);'," light(850);\n window.sparkFX?.play('out');").replace(' light(420,730);'," light(420,730);\n window.sparkFX?.play('home');")
s=s.replace('function expression(frames,ms){','function expression(frames,ms){')
licenses='\n'.join(Path('node_modules/'+p).read_text() for p in ['animejs/LICENSE.md','simplex-noise/LICENSE'])
s+='<!-- magic:start --><script>/*\n'+licenses+'*/\n'+Path('fx.js').read_text()+'</script><!-- magic:end -->'
s=s.replace('<!-- magic:end --><!-- magic:start -->','')
d.joinpath('Rencontre.html').write_text(s)
