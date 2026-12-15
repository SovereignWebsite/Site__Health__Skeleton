"""Build two self-contained review pages. Run python3 build.py [local-cache-directory]."""
import base64,hashlib,html,json,sys,urllib.request
from pathlib import Path
root=Path(__file__).resolve().parent
cache=Path(sys.argv[1]) if len(sys.argv)>1 else root
def read(name):
 return (root/name).read_text(encoding='utf-8')
assets={}
for name,item in json.loads(read('assets.json')).items():
 local=cache/name
 with (local.open('rb') if local.is_file() else urllib.request.urlopen(item['url'],timeout=60)) as response:
  data=response.read()
 if hashlib.sha256(data).hexdigest()!=item['sha256']:
  raise ValueError('Review changed source before building: '+name)
 assets[name]=base64.b64encode(data).decode()
core='data:text/javascript;base64,'+assets.pop('three.core.min.js')
module=base64.b64decode(assets.pop('three.module.min.js')).decode().replace('"./three.core.min.js"','"three-core"')
module='data:text/javascript;base64,'+base64.b64encode(module.encode()).decode()
page=read('index.html')+read('main.html')
page=page.replace('<link rel="stylesheet" href="family.css">','<style>'+read('family.css')+read('hero.css')+'</style>')
page=page.replace('<script src="theme.js"></script>','<script>'+read('theme.js')+'</script>')
page=page.replace('MODEL_NOTICES',html.escape(read('notice.txt')+'\n'+read('MIT.txt')))
page+='<script type="importmap">'+json.dumps({'imports':{'three-core':core,'three':module}})+'</script>\n'
page+='<script type="module">\nimport * as THREE from "three"\nconst files='+json.dumps(assets)+'\n'
page+='\n'.join(read(n) for n in ['twin.js','twin-controls.js','rig.js','models.js','ui.js'])
page+='\n</script></body></html>'
for filename,route in [('Health-Hub.html','health'),('Health-Platform.html','platform-ankle')]:
 Path(filename).write_text(page.replace('const key=location.hash.slice(1)',"const key=location.hash.slice(1)||'"+route+"'"),encoding='utf-8')
