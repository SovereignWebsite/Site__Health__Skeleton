"""python tools/pack.py /path/to/human-atlas/public/models from repo root. Python 3.11, numpy."""
import numpy as np,sys,json,struct,gzip,hashlib,re
from pathlib import Path
src=Path(sys.argv[1])
out=Path('site/assets/models')
parts=json.loads((src/'atlas.json').read_text())['parts']
groups={}
for p in parts:
 n=p['name']
 if n!='Skin' and (p['system']!='skeletal' or re.search('fibularis|iliotibial|tibialis|subscapularis|levator|gingiva',n,re.I)):continue
 layer='bone'
 if n=='Skin':layer='skin'
 elif 'disk' in n:layer='disc'
 elif 'cartilage' in n:layer='cartilage'
 key={'Atlas':'C1','Axis':'C2'}.get(n,p['id'])
 if n.endswith(' vertebra') and layer=='bone':
  a,b,_=n.split()
  key=b[0].upper()+str('First Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth Eleventh Twelfth'.split().index(a)+1)
 zone='body'
 if key!=p['id'] or layer=='disc':zone='spine'
 elif n=='Sacrum' or 'hip bone' in n:zone='pelvis'
 elif re.search(' rib|costal|sternum|Manubrium|Xiphoid',n):zone='ribs'
 elif n=='Skin':zone='skin'
 elif p['bounds'][0][1]>1.49:zone='head'
 p['extras']=dict(key=key,layer=layer,zone=zone,source=p['id'],fma=p['conceptId'])
 groups.setdefault(zone,[]).append(p)
def pad(b,c=b'\0'):return b+c*(-len(b)%4)
def block(b,t):return struct.pack('<I',len(b))+t+b
def pack(zone,rows):
 buf=bytearray()
 nodes=[];meshes=[];views=[];acc=[]
 def add(a,idx=False):
  views.append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes))
  buf.extend(pad(a.tobytes()))
  acc.append(dict(bufferView=len(views)-1,componentType=5123 if idx else 5126,count=len(a),type='SCALAR' if idx else 'VEC3',min=a.min(0).reshape(-1).tolist(),max=a.max(0).reshape(-1).tolist()))
  return len(acc)-1
 for p in rows:
  b=(src/f"body-{p['chunk']}.bin").read_bytes()
  v=np.frombuffer(b,'<f4',3*p['vertexCount'],p['positions']).reshape(-1,3)
  i=np.frombuffer(b,'<u4',p['indexCount'],p['indices'])
  assert i.max()<len(v)<65536
  nodes.append(dict(name=p['name'],mesh=len(meshes),extras=p['extras']))
  meshes.append(dict(primitives=[dict(attributes=dict(POSITION=add(v)),indices=add(i.astype('<u2'),True))]))
 doc=dict(asset=dict(version='2.0',copyright='BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,buffers=[dict(byteLength=len(buf))],bufferViews=views,accessors=acc)
 data=block(pad(json.dumps(doc,separators=(',',':')).encode(),b' '),b'JSON')+block(buf,b'BIN\0')
 raw=struct.pack('<4sII',b'glTF',2,len(data)+12)+data
 data=gzip.compress(raw,mtime=0)
 assert len(data)<2000000
 name=zone+'.glb.gz'
 (out/name).write_bytes(data)
 print(zone,len(rows),len(data),len(raw))
 return dict(asset=name,bytes=len(data),unpacked=len(raw),sha256=hashlib.sha256(data).hexdigest(),parts=[dict(**p['extras'],name=p['name'],triangles=p['indexCount']//3) for p in rows])
manifest=dict(source='https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html',version='isa_BP3D_4.0_obj_99.zip',via='https://github.com/ashemag/human-atlas/tree/1c38bf35c254a891200d3cedecfd57abebe83d8d/public',credit='BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',licence='https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html',terms='https://creativecommons.org/licenses/by/4.0/',changes='Upstream simplification and Y-up metres. Selected surfaces regrouped as GLB, 16-bit indices, normals rebuilt at runtime. Illustrative transforms and colours.',files=[pack(zone+suffix,subset) for zone,rows in groups.items() for suffix,subset in ([(str(i),rows[i::2]) for i in range(2)] if zone in ('spine','head') else [('',rows)])],renderer=dict(source='https://github.com/SovereignWebsite/AgileCell__Education__Knee-VR/tree/bf6a2ed3a754d828574bb7a4b42610ccbaf84797/site/explore/vendor',version='Three.js 0.180.0',licence='MIT, see three-LICENCE.txt beside viewer'))
(out/'LICENCES.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
