"""Run with Python 3.9+ next to Health-Studio.html to build independent offline demos."""
import hashlib,urllib.request,json,base64,zipfile
from pathlib import Path
root=Path(__file__).resolve().parent
manifest=json.loads((root/'assets.json').read_text())
assets={}
for name,item in manifest.items():
 if Path(name).name!=name or name.startswith('.'):
  raise ValueError(f'Bad asset name in assets.json: {name}')
 cached=root/name
 with (cached.open('rb') if cached.exists() else urllib.request.urlopen(item['url'],timeout=60)) as response:
  data=response.read()
 if hashlib.sha256(data).hexdigest()!=item['sha256']:
  raise ValueError(f'Changed source, review before using: {name}')
 assets[name]=base64.b64encode(data).decode()
s=(root/'Health-Studio.html').read_text()
s=s.replace('const remote = ', 'const files='+json.dumps(assets)+'\nfunction loadAsset(url) {return Promise.resolve(new Response(Uint8Array.from(atob(files[url.split("/").pop()]),c=>c.charCodeAt(0))))}\nconst remote = ')
s=s.replace('await fetch(url,','await loadAsset(url,').replace("fetch(remote+","loadAsset(remote+").replace('The anatomy views download public assets on selection.','The anatomical assets are embedded in this local review.').replace('The model needs WebGL and an internet connection.', 'The model needs WebGL.')
out=root/'build'
out.mkdir(exist_ok=True)
(out/'Health-Studio-Offline.html').write_text(s)
with zipfile.ZipFile(out/'Clinic-Examples.zip','w',zipfile.ZIP_DEFLATED) as z:
 for name in 'Health Metrics Supplements Skeleton Simulation Elbow Ankle Tour'.split():
  z.writestr(name+'.html',s.replace("const key=location.hash.slice(1)","const key=location.hash.slice(1)||'"+name.lower()+"'"))
  z.write(root/(name+'.jpg'),arcname=name+'.jpg')
