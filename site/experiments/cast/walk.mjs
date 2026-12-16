// Procedural Digital Me from Health Check, fitted to the Motion Atlas rig.
import * as THREE from '/assets/vendor/three/0.180.0/three.module.min.js'
const el=id=>document.getElementById(id)
// The neutral Digital Me surface rings from Health Check (procedural, fictional adult), fitted below to the Motion Atlas rig.
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// Corner cutting preserves positive radii and the order of the horizontal slices.
function round(rows){
  const out=[rows[0]];
  for(let i=1;i<rows.length;i++)out.push(mix(rows[i-1],rows[i],.25),mix(rows[i-1],rows[i],.75));
  out.push(rows.at(-1));return out;
}
function section(rows,y){
  const i=rows.findIndex(p=>p[0]>=y);
  if(i<=0)return null;
  const a=rows[i-1],b=rows[i];
  return mix(a,b,(y-a[0])/(b[0]-a[0]));
}

function build(shape,size){
  const sex=shape==='male'?1:shape==='female'?-1:0;
  const mass=size==='larger'?1:size==='smaller'?-1:0;
  const height=mass===-1?.89:mass===1?1.018:1;
  const yAt=y=>450+(y-450)*height;
  const parts=[],points={};
  function part(name,rows,side=1,passes=1,n=32){
    let controls=rows.map(([y,w,d,x=0,z=0])=>[y,w,d,x*side,z]);
    for(let i=0;i<passes;i++)controls=round(controls);
    parts.push({name,controls,n});
    return controls;
  }
  const head=1+sex*.035+mass*.04;
  part('head',[[13,.2,.2],[13.5,6,8],[16,13,15],[22,18,20],[31,20,22],[41,19,22,0,1],
    [47,17,20,0,2],[54,15,16,0,5],[61,12,12,0,8],[65,7,7,0,11],[66,.3,.3,0,12]]
    .map(([y,w,d,x,z])=>[y,w*head,d*head,x,z]),1,2,40);
  part('nose',[[35,1,1,0,20],[43,2.6,3,0,22],[47,3.5,4,0,22],[49,.4,.4,0,20]]
    .map(([y,w,d,x,z])=>[y,w,d,x,z*head]),1,1,18);
  const neck=12+sex*1.5+mass*1.5,shoulder=49+sex*6+mass*5;
  const chest=43+sex*5+mass*7,waist=33+sex*4+mass*10+(mass?3:0);
  const belly=waist+3+Math.max(0,mass)*3,hips=44-sex*4+mass*7;
  const torso=part('torso',[[47,9,11,0,-4],[57,neck,13,0,-3],[69,neck,13,0,-2],
    [75,neck+4,15],[80,shoulder*.59,18],[85,shoulder*.94,22],[93,shoulder+4,24],
    [104,chest+3,27+mass*4,0,1],[118,chest,31+mass*5,0,2-sex*2],
    [132,chest-3,29+mass*5,0,2-sex],[153,waist,24+mass*7],
    [170,belly,25+mass*9,0,1+mass*2],[188,hips-3,28+mass*7,0,-1],
    [205,hips,30+mass*6,0,-3],[217,hips-1,29+mass*5,0,-4],[228,hips*.8,23,0,-3],
    [238,14,12],[240,1,1]],1,2,40);
  const onTorso=(y,side)=>{const [,,d,,z]=section(torso,y);return [0,y,z+d*side*.83];};
  Object.assign(points,{head:[0,34,0],neck:[0,70,0],chest:onTorso(120,1),
    upper_back:onTorso(115,-1),lower_back:onTorso(174,-1),brain:[0,33,6],
    lungs:[-19,106,11],heart:[14,128,16],liver:[-19,156,13],stomach:[16,166,10],kidneys:[0,193,-10]});
  for(const side of [-1,1]){
    part('ear',[[35,.5,1,19*head],[39,3,5,19*head],[45,2,3,19*head],[48,.5,1,18*head]],side,1,16);
    const armScale=1+.12*sex+.16*mass;
    const reach=shoulder-49;
    const arm=part('arm',[[84,1,2,44],[86,8,11,46],[91,14,16,48],[102,17,17,50],
      [112,16,16,52],[126,13,14,56],[141,13,14,60],[158,10,11,65,-3],[171,10,11,70,-4],
      [183,12,13,74,-2],[195,11,11,79,1],[220,7,8,88,6],[228,7,8,91,7],
      [240,9,7,94,8],[247,8,6,96,8],[253,2,2,96,8]].map(([y,w,d,x,z])=>{
        const scale=y>220?1:armScale;
        const t=Math.min(1,Math.max(0,(y-115)/95));
        return [y,w*scale,d*scale,x+reach*(1-t)+t*mass*7,z];
      }),side,1,32);
    const offset=mass*7;
    part('thumb',[[230,2,3,87+offset,9],[242,4,4,85+offset,11],[247,1,1,83+offset,12]],side,1,14);
    for(let j=0;j<4;j++)part('finger',[[244,2.4,2.5,89+j*4.4+offset,9],[252,2,2,91+j*4.3+offset,9],
      [263-Math.abs(j-1)*2,1.6,1.8,93+j*4+offset,10],[265-Math.abs(j-1)*2,.5,.7,93+j*4+offset,10]],side,0,12);
    const thigh=hips/2;
    const leg=part('leg',[[192,6,10,thigh],[205,thigh-3,22+mass*5,thigh],[226,thigh,28+mass*5,thigh,-2],
      [245,thigh-.5,26+mass*5,thigh],[266,thigh-1,23+mass*5,thigh,2],[292,15+mass*2,18,22+mass*3-sex,4],
      [303,13+mass,15,23+mass*3,4],[312,13+mass,16,23+mass*3,4],[322,12+mass,14,23+mass*3,4],
      [337,14+mass,16,24+mass*3],[352,16+mass*2,18,25+mass*3,-4],[367,14+mass*2,16,25+mass*3,-5],
      [386,10+mass,11,25+mass*3,-4],[409,7,9,25+mass*3,-2],[419,8,10,25+mass*3,-2],
      [426,9,12,26+mass*3],[434,11,19,27+mass*3,7],[441,12,27,29+mass*3,13],
      [447,12,27,30+mass*3,13],[449,9,24,30+mass*3,12],[450,2,5,30+mass*3]],side);
    const prefix=side===1?'left_':'right_';
    for(const [name,y] of Object.entries({shoulder:99,arm:139,elbow:171,wrist_hand:233,hip:207,knee:313,ankle_foot:422})){
      const [,w,d,x,z]=section(y<180||name==='wrist_hand'?arm:leg,y);
      points[prefix+name]=[x+(name==='hip'?side*w*.46:0),y,z+d*.35];
    }
  }
  for(const point of Object.values(points))point[1]=yAt(point[1]);
  return {parts,points};
}
const createTwin={parts:()=>build('neutral','regular').parts}

const rad = Math.PI / 180
const shift = (p) => new M().makeTranslation(p.x, p.y, p.z)
const rotation = (angles) =>
  new M().makeRotationFromEuler(
    new T.Euler(...angles.map((a) => a * rad), 'ZYX'),
  )
const pivot = (p, r) => shift(p).multiply(r).multiply(shift(p.clone().negate()))
let lumbar, snapshot
function prepareRig() {
  const ord = ['first', 'second', 'third', 'fourth', 'fifth']
  lumbar = ord.map((word, i) => {
    const disc = meshes.find(
      (m) => m.name === 'Intervertebral disk of ' + word + ' lumbar vertebra',
    )
    return { pivot: centre(disc), disc, bone: byKey.get('L' + (i + 1)) }
  })
  for (const m of meshes) {
    const n = m.name.toLowerCase()
    m.segment = 'trunk'
    const sign = n.includes('left') ? 'l' : n.includes('right') ? 'r' : ''
    if (m.userData.zone === 'pelvis') m.segment = 'pelvis'
    if (sign && m.userData.zone === 'body') {
      if (/femur|patella/.test(n)) m.segment = sign + 'thigh'
      else if (/tibia|fibula/.test(n)) m.segment = sign + 'shin'
      else if (/toe|foot|tarsal|talus|calcaneus|cuboid|cuneiform/.test(n))
        m.segment = sign + 'foot'
      else if (/humerus/.test(n)) m.segment = sign + 'arm'
      else if (
        /radius|ulna|finger|thumb|metacarpal|trapez|pisiform|capitate|scaphoid|triquetral|lunate|hamate/.test(
          n,
        )
      )
        m.segment = sign + 'forearm'
    }
  }
  lumbar.forEach(({ disc, bone }, i) => {
    disc.segment = 'disc' + i
    bone.segment = 'L' + (i + 1)
  })
}
function sample(c, t) {
  const f = t * (c.samples.length - 1),
    i = Math.floor(f),
    a = c.samples[i],
    b = c.samples[Math.min(i + 1, c.samples.length - 1)]
  return a.map((v, k) => v + (b[k] - v) * (f - i))
}
function limbs(rig, row, s) {
  const k = s === 1 ? 'l' : 'r',
    start = s === 1 ? 7 : 22
  const dir = (i) => new V().fromArray(row, start + 3 * i).normalize()
  const pt = (x, y, z) => new V(s * x, y, z)
  const hip = pt(0.089, 0.886, -0.012),
    knee = pt(0.079, 0.45, -0.018),
    ankle = pt(0.073, 0.073, -0.022)
  const shoulder = pt(0.165, 1.39, -0.023),
    elbow = pt(0.217, 1.119, -0.034),
    wrist = pt(0.245, 0.901, 0.004)
  function segment(parent, a, b, d) {
    const q = new T.Quaternion().setFromUnitVectors(
      b.clone().sub(a).normalize(),
      d,
    )
    return shift(a.clone().applyMatrix4(parent))
      .multiply(new M().makeRotationFromQuaternion(q))
      .multiply(shift(a.clone().negate()))
  }
  const thigh = (rig[k + 'thigh'] = segment(rig.pelvis, hip, knee, dir(0)))
  const shin = (rig[k + 'shin'] = segment(thigh, knee, ankle, dir(1)))
  rig[k + 'foot'] = segment(shin, ankle, pt(0.085, 0.032, 0.145), dir(2))
  const upper = (rig[k + 'arm'] = segment(rig.trunk, shoulder, elbow, dir(3)))
  rig[k + 'forearm'] = segment(upper, elbow, wrist, dir(4))
}

const T = THREE, M = T.Matrix4, V = T.Vector3
const centre = mesh => mesh.geometry.boundingBox.getCenter(new V())
const meshes = [], byKey = new Map()
const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,.01,1000)
const skeleton = new T.Group(), joint = new T.Group()
scene.add(skeleton, joint, new T.HemisphereLight(0xfff6ec,0x8da8be,1.5))
for (const [x,y,z,colour,power] of [[3,5,4,0xfff4de,2.1],[-4,2,-3,0x80dfff,2.5],[-3,0,3,0xe0edff,.8]]) {
  const light = new T.DirectionalLight(colour,power)
  light.position.set(x,y,z)
  scene.add(light)
}
function loadAsset(name){
 return fetch('/assets/'+(name==='cycles.json'?'motion/':'models/')+name)
}
const skeletonFiles = ['spine0','spine1','pelvis','ribs','head0','head1','body']
let clipsByName, rigPose, renderer, cycle, yaw, phase, current, ready, requestId, lastTime, loadingId = 0
const cache = {}
async function getModel(url,isJoint) {
  const response = await loadAsset(url)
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
  const [clips,...groups] = await Promise.all([
    loadAsset('cycles.json').then(r=>r.json()),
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
  const dark = (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')) === 'dark'
  const bone = dark ? 0xb1e3ec : 0xd9be90
  const warm = dark ? 0xbdff68 : 0xcc542b
  const tissue = dark ? 0x2bbbc0 : 0x42908c
  for (const m of meshes) {
    const focus = ['ankle','tour'].includes(current) && /talus/i.test(m.name) || current==='elbow' && m.segment==='lforearm'
    m.material.color.set(focus || m.userData.key===el('bone').value ? warm : m.userData.layer==='bone' ? bone : tissue)
  }
  for (const m of joint.children) {
    m.material.color.set(['tibia','patella','femur','fibula'].includes(m.name)?bone:
      ['acl','pcl','mcl','lcl','patellar','biceps','popliteus'].includes(m.name)?warm:tissue)
  }
}
function drawModel(){
  if (!ready || !renderer) return

  const w = el('model').clientWidth, h = el('model').clientHeight
  if (!w || !h) return
  if (el('model').width !== Math.floor(w*renderer.getPixelRatio()) || el('model').height !== Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false)
  walkPose()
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
  let target = new V(0,.86,0)
  if(tour)target.lerp(new V(.073,.085,.038).applyMatrix4(rigPose.lfoot),zoom)
  if (current==='ankle') target = new V(.073,.09,.035).applyMatrix4(rigPose.lfoot)
  if (current==='shoulder') target = new V(.142,1.338,-.023).applyMatrix4(rigPose.trunk)
  if (current==='elbow') target = new V(.217,1.119,-.034).applyMatrix4(rigPose.larm)
  if (current==='spine') target = new V(0,1.16,-.04).applyMatrix4(rigPose.trunk)
  camera.position.setFromSphericalCoords(4,Math.PI/2-.06,yaw+(tour?.32+1.02*ease(time,0,.74):0)).add(target)
  camera.lookAt(target)

  el('progress').value = phase*100
  el('value').value = Math.round(phase*100)+'%'
  if(tour){
    el('progress').value=time*100
    el('value').value=(time*9).toFixed(1)+'s'
    el('caption').textContent=(time<.25?'01   Digital Me':time<.69?'02   Walking skeleton':'03   Left ankle')+'  ·  Drag to turn, scrub to revisit.'
  }
  renderer.render(scene,camera)
}
async function activateModel(which,token) {
  el('loading').hidden = false
  el('loading').textContent = 'Loading Motion Atlas…'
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
    el('loading').textContent = 'The model could not be shown. Select a view again to retry.'
  }
}
new ResizeObserver(drawModel).observe(el('model'))
const repaint=()=>{if(ready){paintMaterials();drawModel()}}
new MutationObserver(repaint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',repaint)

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

let wantsMotion=!matchMedia('(prefers-reduced-motion: reduce)').matches
function seek(t){
 time=t
 phase=current==='tour'?(.12+9*t/cycle.seconds)%1:t
 drawModel()
}
function tick(now){
 if(!wantsMotion || !ready)return
 const step=lastTime?Math.min(.08,(now-lastTime)/1000):0
 lastTime=now
 const t=time+step/(current==='tour'?9:cycle.seconds)
 if(t>=1 && current==='tour'){seek(1);pause();return}
 seek(t%1)
 requestId=requestAnimationFrame(tick)
}
function pause(){
 wantsMotion=false
 cancelAnimationFrame(requestId)
 el('play').textContent='Play'
}
function play(){
 cancelAnimationFrame(requestId)
 wantsMotion=true
 lastTime=0
 if(time>=1)seek(0)
 el('play').textContent='Pause'
 requestId=requestAnimationFrame(tick)
}
const views={tour:'Digital Me',skeleton:'Full skeleton',spine:'Spine and pelvis',ankle:'Left ankle'}
function view(name){
 current=name
 time=phase=0
 yaw=name==='spine'?Math.PI:name==='ankle'?1.45:0
 el('caption').textContent=views[name]+' · Drag or use arrow keys to turn.'
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===name))
 activateModel('walk',++loadingId)
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>view(b.dataset.view)
el('bone').onchange=()=>view('spine')
el('play').onclick=()=>wantsMotion?pause():play()
el('progress').oninput=e=>{pause();seek(Number(e.target.value)/100)}
const canvas=el('model')
let x
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){yaw+=(e.clientX-x)*.012;x=e.clientX;drawModel()}}
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.2:.2;drawModel()}}
// Load the models only when the figure is on screen, and pause the motion while it is off screen.
let started=false, resume=false
new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting){
  if(!started){started=true;view(location.hash==='#spine'?'spine':location.pathname.includes('/cast/')?'tour':'skeleton')}
  else if(resume){resume=false;play()}
 }else if(started && wantsMotion){resume=true;pause()}
}).observe(canvas)
