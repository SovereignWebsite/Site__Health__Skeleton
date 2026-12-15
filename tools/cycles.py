"""Run python tools/cycles.py [directory with CMU files] from repository root. Requires numpy and scipy."""
from pathlib import Path
import hashlib,json,re,sys,urllib.request
import numpy as np
from scipy.spatial.transform import Rotation

out=Path('site/assets/motion')
lic=json.loads((out/'LICENCES.json').read_text())
def read(name):
    data=(Path(sys.argv[1])/name).read_bytes() if len(sys.argv)>1 else urllib.request.urlopen(lic['base']+name,timeout=30).read()
    if hashlib.sha256(data).hexdigest()!=lic['sha256'][name]:
        raise ValueError('Unexpected source bytes: '+name)
    return data.decode('ascii').replace('\r','')

def xyz(d):
    return Rotation.from_euler('xyz',d,degrees=True).as_matrix()

bones={}
asf=read('02.asf')
for block in asf.split(':bonedata')[1].split(':hierarchy')[0].split('begin')[1:]:
    lines={a[0]:a[1:] for a in map(str.split,block.splitlines()) if a}
    bones[lines['name'][0]]=(xyz(list(map(float,lines['axis'][:3]))),np.array(lines['direction'],float),lines.get('dof',[]))
parents=[(p[0],kid) for p in map(str.split,asf.split(':hierarchy')[1].splitlines()) for kid in p[1:]]
def sample(frame):
    channels={row[0]:list(map(float,row[1:])) for row in map(str.split,frame.splitlines()) if row}
    root=channels['root']
    orient={'root':xyz(root[3:])}
    for parent,key in parents:
        basis,_,dof=bones[key]
        angles=dict(zip(dof,channels.get(key,[]),strict=True))
        local=xyz([angles.get(axis,0) for axis in ('rx','ry','rz')])
        orient[key]=orient[parent]@basis@local@basis.T
    values=[root[1]*.0254/.45,*root[3:],*channels['lowerback']]
    for side in 'lr':
        for segment in ['femur','tibia','foot','humerus','radius']:
            key=side+segment
            values.extend(orient[key]@bones[key][1])
    return values

def cycle(name,start,end):
    frames=re.split(r'^\d+\s*$',read(name),flags=re.M)[1:]
    values=np.array([sample(f) for f in frames[start:end+1]])
    # Match the endpoints gradually. Keep the measured timing of one stride.
    t=np.linspace(0,1,len(values))[:,None]
    values-=(t-.5)*(values[-1]-values[0])
    values[:,0]-=values[:,0].mean()
    return dict(source=name,firstFrame=start+1,lastFrame=end+1,seconds=(end-start)/lic['fps'],samples=values.round(6).tolist())

data={'walking':cycle('02_01.amc',104,236),'running':cycle('02_03.amc',24,116)}
(out/'cycles.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
