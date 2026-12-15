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
# Bind inline content in the standalone artefact only. The hosted page retains
# its original family policy and external styles and scripts.
import hashlib
def digest(text):
    return base64.b64encode(hashlib.sha256(text.encode()).digest()).decode()

css=(a/'page.css').read_text()
# data: in script-src and connect-src is needed: three.js and the models are inlined as data: URLs
# in this single offline file; the file takes no input, so there is no injection sink (SK-2, SK3-2).
policy=(f"default-src 'none'; script-src 'sha256-{digest(j)}' data:; "
        f"style-src 'sha256-{digest(css)}'; img-src data:; connect-src data:; "
        "base-uri 'none'; form-action 'none'; object-src 'none'")
html=(a/'index.html').read_text()
html,count=re.subn(r'(<meta http-equiv="Content-Security-Policy" content=")[^"]+(">)',
                   lambda match:match[1]+policy+match[2],html)
assert count==1
style='<link rel="stylesheet" href="page.css">'
script='<script type="module" src="viewer.js"></script>'
assert style in html and script in html
html=html.replace(style,'<style>'+css+'</style>').replace(script,'<script type="module">'+j+'</script>')
# The family bar loads /family/ from the live site, which a standalone file cannot
# reach and its CSP refuses: leave it out of the offline artefact only.
family=['<link rel="stylesheet" href="/family/health-family.css">',
        '<script type="module" src="/family/health-family.mjs"></script>',
        '<nav class="health-sites" aria-label="Health family" data-health-family></nav>']
for tag in family:
    assert tag in html
    html=html.replace(tag,'')
html=html.replace('</body>','<!-- '+(v/'LICENSE.txt').read_text()+' --></body>')
Path('Skeleton-Atlas.html').write_text(html)
