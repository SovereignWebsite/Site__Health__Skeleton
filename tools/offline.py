from pathlib import Path
import base64,json
a=Path('site/experiments/atlas')
j=(a/'viewer.js').read_text()
three=(a/'three-0.180.0.js').read_bytes()
data={p.name.split('.')[0]:base64.b64encode(p.read_bytes()).decode() for p in Path('site/assets/models').glob('*.gz')}
j=j.replace('./three-0.180.0.js','data:text/javascript;base64,'+base64.b64encode(three).decode()).replace("fetch('../../assets/models/' + name + '.glb.gz')","fetch('data:application/octet-stream;base64,'+"+json.dumps(data)+"[name])")
html=(a/'index.html').read_text().replace('src="viewer.js">','>'+j).replace('</body>','<!-- '+(a/'three-LICENCE.txt').read_text()+' --></body>')
Path('Skeleton-Atlas.html').write_text(html)
