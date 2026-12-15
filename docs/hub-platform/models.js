const T = THREE, M = T.Matrix4, V = T.Vector3
const centre = mesh => mesh.geometry.boundingBox.getCenter(new V())
const meshes = [], byKey = new Map(), kneeParts = {}
const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,.01,1000)
const skeleton = new T.Group(), joint = new T.Group()
scene.add(skeleton, joint, new T.HemisphereLight(0xfff6ec,0x8da8be,1.5))
for (const [x,y,z,colour,power] of [[3,5,4,0xfff4de,2.1],[-4,2,-3,0x80dfff,2.5],[-3,0,3,0xe0edff,.8]]) {
  const light = new T.DirectionalLight(colour,power)
  light.position.set(x,y,z)
  scene.add(light)
}
function loadAsset(name){
 return new Response(Uint8Array.from(atob(files[name]),c=>c.charCodeAt(0)))
}
const skeletonFiles = ['spine0','spine1','pelvis','ribs','head0','head1','body']
let clipsByName, rigPose, renderer, cycle, yaw, phase, current, ready, requestId, lastTime, loadingId = 0
const cache = {}
async function getModel(url,isJoint) {
  const response = loadAsset(url)
  if (!response.ok) throw Error('Missing model')
  let data = await response.arrayBuffer()
  if (new Uint8Array(data)[0] === 31) {
    data = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }
  const length = new DataView(data).getUint32(12,true)
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,length)))
  function attribute(id) {
    const a = doc.accessors[id], view = doc.bufferViews[a.bufferView]
    const width = a.type === 'VEC3' ? 3 : 1
    const Type = {5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
    const offset = 28 + length + (view.byteOffset||0) + (a.byteOffset||0)
    return new T.BufferAttribute(new Type(data,offset,a.count*width),width)
  }
  return doc.nodes.map(node => {
    const part = doc.meshes[node.mesh].primitives[0]
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position',attribute(part.attributes.POSITION))
    geometry.setIndex(attribute(part.indices))
    if (isJoint) geometry.scale(1000,1000,1000)
    geometry.computeVertexNormals()
    geometry.computeBoundingBox()
    const m = new T.Mesh(geometry,new T.MeshStandardMaterial({roughness:.63,side:T.DoubleSide}))
    m.name = node.name
    m.userData = node.extras || {}
    if (isJoint) m.userData.original = geometry.attributes.position.array.slice()
    else m.matrixAutoUpdate = false
    return m
  })
}
async function loadScene(which) {
  if (which === 'knee') {
    const parts = await getModel('knee.glb',true)
    for (const m of parts) {
      joint.add(m)
      kneeParts[m.name] = m
    }
    return
  }
  const [clips,...groups] = await Promise.all([
    loadAsset('cycles.json').json(),
    ...skeletonFiles.map(name=>getModel(name+'.glb.gz',false))
  ])
  clipsByName = clips
  for (const m of groups.flat()) {
    meshes.push(m)
    skeleton.add(m)
    byKey.set(m.userData.key,m)
  }
  prepareRig()
}
function walkPose() {
  const row = sample(cycle,phase)
  const pelvis = new M().makeTranslation(0,row[0],0)
    .multiply(pivot(new V(0,.9,-.01),rotation(row.slice(1,4))))
  const rig = {pelvis}
  let chain = pelvis.clone()
  const angles = row.slice(4,7).map(a=>a/5)
  for (let i=4;i>=0;i--) {
    const point = lumbar[i].pivot
    rig['disc'+i] = chain.clone().multiply(pivot(point,rotation(angles.map(a=>a/2))))
    chain = chain.clone().multiply(pivot(point,rotation(angles)))
    rig['L'+(i+1)] = chain
  }
  rig.trunk = chain
  limbs(rig,row,1)
  limbs(rig,row,-1)
  rigPose = rig
  for (const m of meshes) {
    m.matrix.copy(rig[m.segment])
    m.matrixWorldNeedsUpdate = true
  }
}
function paintMaterials(){
  const dark = document.documentElement.dataset.theme === 'dark'
  const bone = dark ? 0xb1e3ec : 0xd9be90
  const warm = dark ? 0xbdff68 : 0xcc542b
  const tissue = dark ? 0x2bbbc0 : 0x42908c
  for (const m of meshes) {
    const focus = ['ankle','tour'].includes(current) && /talus/i.test(m.name) || current==='elbow' && m.segment==='lforearm'
    m.material.color.set(focus || m.userData.key==='L4' ? warm : m.userData.layer==='bone' ? bone : tissue)
  }
  for (const m of joint.children) {
    m.material.color.set(['tibia','patella','femur','fibula'].includes(m.name)?bone:
      ['acl','pcl','mcl','lcl','patellar','biceps','popliteus'].includes(m.name)?warm:tissue)
  }
}
function drawModel(){
  if (!ready || !renderer) return
  const isKnee = current==='knee'
  const w = el('model').clientWidth, h = el('model').clientHeight
  if (!w || !h) return
  if (el('model').width !== Math.floor(w*renderer.getPixelRatio()) || el('model').height !== Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false)
  if (isKnee) kneePose(kneeParts,phase*90,0)
  else walkPose()
  const tour=current==='tour'
  const zoom=tour?ease(time,.47,.81):0
  if(tour && !surfaceMesh)surfaceMesh=makeSurface()
  if(surfaceMesh){
    surfaceMesh.visible=tour && time<.41
    if(surfaceMesh.visible)surfaceMesh.pose(time)
  }
  if(tour)for(const m of meshes){
    const near=['lshin','lfoot'].includes(m.segment)
    const opacity=ease(time,.125,.18)*(near?1:1-ease(time,.63,.79))
    m.visible=opacity>0
    m.material.transparent=opacity<1
    m.material.opacity=opacity
    m.material.depthWrite=opacity===1
  }
  const half = tour?1.01-.826*zoom:{shoulder:.226,knee:86,ankle:.21,elbow:.22,spine:.43}[current] || 1.01
  Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half,bottom:-half})
  camera.updateProjectionMatrix()
  let target = isKnee ? new V(0,0,-4) : new V(0,.86,0)
  if(tour)target.lerp(new V(.073,.085,.038).applyMatrix4(rigPose.lfoot),zoom)
  if (current==='ankle') target = new V(.073,.09,.035).applyMatrix4(rigPose.lfoot)
  if (current==='shoulder') target = new V(.142,1.338,-.023).applyMatrix4(rigPose.trunk)
  if (current==='elbow') target = new V(.217,1.119,-.034).applyMatrix4(rigPose.larm)
  if (current==='spine') target = new V(0,1.16,-.04).applyMatrix4(rigPose.trunk)
  camera.position.setFromSphericalCoords(isKnee?400:4,Math.PI/2-.06,yaw+(tour?.32+1.02*ease(time,0,.74):0)).add(target)
  camera.lookAt(target)
  skeleton.visible = !isKnee
  joint.visible = isKnee
  el('progress').value = phase*100
  el('value').value = Math.round(phase*(isKnee?90:100))+(isKnee?'°':'%')
  if(tour){
    el('progress').value=time*100
    el('value').value=(time*9).toFixed(1)+'s'
    el('caption').textContent=(time<.25?'01   Digital Me':time<.69?'02   Walking skeleton':'03   Left ankle')+'  ·  Drag to turn, scrub to revisit.'
  }
  renderer.render(scene,camera)
}
async function activateModel(which,token) {
  el('loading').hidden = false
  el('loading').textContent = 'Loading '+(which==='walk'?'Motion Atlas':'Knee VR')+'…'
  try {
    if (!renderer) {
      renderer = new T.WebGLRenderer({canvas:el('model'),alpha:true,antialias:true})
      renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    }
    cache[which] ??= loadScene(which).catch(error=>{delete cache[which];throw error})
    await cache[which]
    if (token!==loadingId) return
    if (which==='walk') {
      cycle = current==='simulation' ? clipsByName.running : clipsByName.walking
      for (const m of meshes) {
        Object.assign(m.material,{transparent:false,opacity:1,depthWrite:true})
        if (current==='shoulder') m.visible=m.segment==='larm'||(/left/i.test(m.name)&&/scapula|clavicle|rib/i.test(m.name))
        else if (current==='elbow') m.visible = ['larm','lforearm'].includes(m.segment)
        else if (current==='ankle') m.visible = ['lshin','lfoot'].includes(m.segment)
        else if (current==='spine') m.visible = ['spine','pelvis'].includes(m.userData.zone)
        else m.visible = true
      }
    }
    ready = true
    paintMaterials()
    drawModel()
    el('loading').hidden = true
    el('play').disabled = el('progress').disabled = false
    if (wantsMotion) play()
  } catch(error) {
    if (token!==loadingId) return
    console.error(error)
    el('loading').textContent = 'The model needs WebGL. Select this option again to retry.'
  }
}
new ResizeObserver(drawModel).observe(el('model'))
new MutationObserver(()=>{paintMaterials();drawModel()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})

// Fit the neutral Digital Me rings to the Motion Atlas rest pose.
// Two neighbouring reference segments drive each ring.
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
let time=0, surfaceMesh
function makeSurface(){
 const points=[],indices=[],rings=[]
 for(const {name,controls,n} of createTwin.parts()){
  controls.forEach(([y,w,d,x,z],j)=>{
   const side=x>0?'l':'r', first=points.length/3
   let a='trunk',b='pelvis',mix=ease(y,145,204),sx=.00395
   if(name==='leg'){
    sx=.0033
    if(y<255){a='pelvis';b=side+'thigh';mix=ease(y,190,235)}
    else if(y<370){a=side+'thigh';b=side+'shin';mix=ease(y,307,343)}
    else {a=side+'shin';b=side+'foot';mix=ease(y,414,442)}
   }else if(['arm','thumb','finger'].includes(name)){
    sx=.00352-.00077*ease(y,96,225)
    if(y<125){b=side+'arm';mix=ease(y,82,111)}
    else {a=side+'arm';b=side+'forearm';mix=ease(y,145,181)}
   }
   rings.push({first,n,a,b,mix})
   for(let k=0;k<n;k++){
    const t=2*Math.PI*k/n,i=first+k,h=first+(k+1)%n
    points.push(x*sx+w*.00396*Math.cos(t),(450-y)*.003955,(z+d*Math.sin(t))*.00405-.012)
    if(j)indices.push(i-n,h-n,i,h-n,h,i)
   }
  })
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const plane=new T.Plane(new V(0,-1,0),2)
 const mat=new T.MeshStandardMaterial({color:0x398ec9,roughness:.38,clippingPlanes:[plane]})
 const skin=new T.Mesh(geo,mat)
 skin.frustumCulled=false
 const src=new T.Float32BufferAttribute(points,3),p=new V(),q=new V()
 skin.pose=function(t){
   plane.constant=1.83-2*ease(t,.13,.41)
   for(const {first,n,a,b,mix} of rings){
    for(let i=first;i<first+n;i++){
     p.fromBufferAttribute(src,i);q.copy(p)
     p.applyMatrix4(rigPose[a]).lerp(q.applyMatrix4(rigPose[b]),mix)
     geo.attributes.position.setXYZ(i,p.x,p.y,p.z)
    }
   }
   geo.attributes.position.needsUpdate=true
   geo.computeVertexNormals()
 }
 scene.add(skin)
 renderer.localClippingEnabled=true
 return skin
}
