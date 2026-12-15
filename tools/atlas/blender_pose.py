"""blender -b --factory-startup -P blender_pose.py -- site/experiments/atlas pose.json atlas.blend"""
import sys,json,base64,gzip,struct,bpy
from pathlib import Path
from mathutils import Matrix
folder,pose,target=map(Path,sys.argv[sys.argv.index('--')+1:])
poses={d['id']:d['matrix'] for d in json.loads(pose.read_text())['parts']}
bpy.ops.wm.read_factory_settings(use_empty=True)
axes=Matrix.Rotation(1.5707963267948966,4,'X')
for path in sorted(folder.glob('pack[0-4].js')):
 data=gzip.decompress(base64.b64decode(path.read_text().split("'")[1]))
 size=struct.unpack_from('<I',data,12)[0]
 doc=json.loads(data[20:20+size])
 def read(i,width):
  a=doc['accessors'][i]
  start=28+size+doc['bufferViews'][a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0)
  fmt={5126:'f',5125:'I',5123:'H'}[a['componentType']]
  return list(struct.iter_unpack('<3'+fmt,data[start:start+a['count']*width*struct.calcsize(fmt)]))
 for mesh in doc['meshes']:
  k=mesh['name']
  if k not in poses:continue
  p=mesh['primitives'][0]
  geo=bpy.data.meshes.new(k)
  geo.from_pydata(read(p['attributes']['POSITION'],3),[],read(p['indices'],1))
  geo.update()
  obj=bpy.data.objects.new(k,geo)
  bpy.context.scene.collection.objects.link(obj)
  m=poses[k]
  obj.matrix_world=axes @ Matrix([m[i:i+4] for i in range(0,16,4)]).transposed()
  for poly in geo.polygons:poly.use_smooth=True
assert len(bpy.context.scene.objects)==len(poses)>0
bpy.ops.wm.save_as_mainfile(filepath=str(target.resolve()))
