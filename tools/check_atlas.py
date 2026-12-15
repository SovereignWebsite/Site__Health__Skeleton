"""Run from repo root after packing."""
from pathlib import Path
import gzip,hashlib,json,struct
root=Path('site/assets/models')
parts={}
for asset in json.loads((root/'LICENCES.json').read_text())['files']:
    data=(root/asset['asset']).read_bytes()
    assert len(data)==asset['bytes']<2000000
    assert hashlib.sha256(data).hexdigest()==asset['sha256']
    b=gzip.decompress(data)
    assert struct.unpack_from('<4sII',b)==(b'glTF',2,len(b))
    doc=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
    for node,row in zip(doc['nodes'],asset['parts'],strict=True):
        key=node['extras']['key']
        assert key==row['key'] and key not in parts
        parts[key]=row
        prim=doc['meshes'][node['mesh']]['primitives'][0]
        assert doc['accessors'][prim['indices']]['count']==3*row['triangles']
assert all(f'{letter}{i}' in parts for letter,n in [('C',7),('T',12),('L',5)] for i in range(1,n+1))
assert sum(p['layer']=='disc' for p in parts.values())==23
print(len(parts),'surfaces verified')
