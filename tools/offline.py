from pathlib import Path
import base64,json
a=Path('site/experiments/atlas')
j=(a/'viewer.js').read_text()
v=Path('site/assets/vendor/three/0.180.0')
core='data:text/javascript;base64,'+base64.b64encode((v/'three.core.min.js').read_bytes()).decode()
mod=(v/'three.module.min.js').read_text().replace('"./three.core.min.js"',json.dumps(core))
three=mod.encode()
data={p.name.split('.')[0]:base64.b64encode(p.read_bytes()).decode() for p in Path('site/assets/models').glob('*.gz')}
j=j.replace('../../assets/vendor/three/0.180.0/three.module.min.js','data:text/javascript;base64,'+base64.b64encode(three).decode()).replace("fetch('../../assets/models/' + name + '.glb.gz')","fetch('data:application/octet-stream;base64,'+"+json.dumps(data)+"[name])")
import re
j,n=re.subn(r"await \(await fetch\('\.\./\.\./assets/motion/cycles.json'\)\)\.json\(\)",lambda _:Path('site/assets/motion/cycles.json').read_text().strip(),j)
assert n==1 and "fetch('../../assets/" not in j
html=(a/'index.html').read_text().replace('src="viewer.js">','>'+j).replace('</body>','<!-- '+(v/'LICENSE.txt').read_text()+' --></body>')
Path('Skeleton-Atlas.html').write_text(html)
