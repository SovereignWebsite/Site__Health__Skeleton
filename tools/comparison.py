"""Run from repo root with a Knee VR dev checkout as the argument. Output is for local review only."""
from pathlib import Path
from base64 import b64encode
from hashlib import sha256
import sys
page=Path('tools/comparison.template').read_text()
for name,path in {'THREE':Path('site/experiments/atlas/three-0.180.0.js'),
                  'BODY':Path('site/assets/models/body.glb.gz'),
                  'KNEE':Path(sys.argv[1])/'site/assets/models/knee.glb'}.items():
    data=path.read_bytes()
    if name=='KNEE' and sha256(data).hexdigest()!='799a96c1537fb97a94d6224f0807adfd5bec0f1638e5e297ec2544a17e8203f8':
        raise ValueError('Expected the reviewed Knee VR extract at bf6a2ed')
    page=page.replace('{{'+name+'}}',b64encode(data).decode())
Path('Knee-Comparison.html').write_text(page)
