"""Run with Python 3.12, trimesh 5.2.5, fast-simplification 0.2.0 and numpy.
Place isa_element_parts.txt and isa_BP3D_4.0_obj_99.zip from LICENCES.json beside this script."""
from collections import defaultdict
parts=defaultdict(list)
for line in open('isa_element_parts.txt'):
 f,n,k=line.strip().split('\t')
 parts[f,n].append(k)
bones=set(parts['FMA5018','bone organ'])
discs=set(parts['FMA10446','intervertebral disk'])
import zipfile,io,json,trimesh,hashlib
from pathlib import Path
archive=Path('isa_BP3D_4.0_obj_99.zip')
z=zipfile.ZipFile(archive)
extra={'FMA7486','FMA7487','FMA7488','FMA7163','FMA7591'}
keys=bones|discs|{k for (f,n),v in parts.items() if f in extra for k in v}
scenes=[trimesh.Scene() for _ in range(5)]
records=[]
for k in sorted(keys):
 file=next(p for p in z.namelist() if p.endswith('/'+k+'.obj'))
 import re
 header=z.read(file)[:900].decode('utf8')
 f=re.search('Concept ID : (FMA[0-9]+)',header)[1]
 name=re.search('English name : (.*)',header)[1].strip().lower()
 m=trimesh.load(io.BytesIO(z.read(file)),file_type='obj',force='mesh')
 orig=len(m.faces)
 print(k,name,orig,m.bounds.mean(0).round(1),flush=True)
 layer='skin' if f=='FMA7163' else 'discs' if k in discs else 'cartilage' if 'cartilage' in name else 'bones'
 limit=10000 if layer=='skin' else 2000 if 'vertebra' in name or name in ('axis','atlas','sacrum') else 1300 if 'hip bone' in name else 520
 if layer in ('discs','cartilage'):limit=320
 if orig>limit:m=m.simplify_quadric_decimation(face_count=limit)
 m.vertices=m.vertices[:,[0,2,1]]*[.001,.001,-.001]
 group=0 if 'vertebra' in name or name in ('sacrum','axis','atlas') else 1+int(k[2:])%4
 scenes[group].add_geometry(m,node_name=k,geom_name=k)
 records.append(dict(id=k,fma=f,name=name,layer=layer,sourceTriangles=orig,triangles=len(m.faces)))
import gzip,base64
for i,scene in enumerate(scenes):
 data=scene.export(file_type='glb')
 Path(f'pack{i}.js').write_text("packs.push('"+base64.b64encode(gzip.compress(data,mtime=0)).decode()+"')\n")

Path('parts.json').write_text(json.dumps(records,indent=1))
print(hashlib.sha256(archive.read_bytes()).hexdigest())
