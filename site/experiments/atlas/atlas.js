'use strict'
const $=id=>document.getElementById(id), T=THREE, V=T.Vector3, M=T.Matrix4
const canvas=document.querySelector('canvas'), scene=new T.Scene(), cam=new T.OrthographicCamera()
const meshes=[], layers={}, hidden=new Set(), centre=new V(), ray=new T.Raycaster()
const names=['Whole body','Colour guide','Night light','Motion axes','Under the skin','Exploded spine','Spine & pelvis','Movement study','Tissue layers','Lumbar spine','Pelvis']
const codes=['atlas','axis',...'third fourth fifth sixth seventh'.split(' ').map(x=>x+' cervical vertebra')]
const ordinal='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(' ')
function code(n){
 if(codes.includes(n))return 'C'+(codes.indexOf(n)+1)
 if(/^(\w+) (thoracic|lumbar) vertebra$/.test(n))return n.split(' ')[1][0].toUpperCase()+(ordinal.indexOf(n.split(' ')[0])+1)
 return ''
}
let renderer, selected, mode=0, yaw=.25, pitch=0, height=2.15, playing=false, speed=1, frame=0, compare=false, isolated=null, manual=null
const axes=new T.AxesHelper(.16)
scene.add(axes,new T.HemisphereLight(0xfff9ee,0x8399b0,1.65))
for(const [x,y,z,c,p] of [[3,6,4,0xffedd6,2.1],[-4,2,-3,0x96dcff,2.6],[-4,1,3,0xdeeaff,.8]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
}
// Only the indexed, untransformed POSITION primitives emitted by build.py.
async function unpack(pack){
 const stream=new Blob([Uint8Array.from(atob(pack),c=>c.charCodeAt(0))]).stream()
 const b=await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const length=new DataView(b).getUint32(12,true)
 const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,length)))
 function attr(i){
  const a=gltf.accessors[i],v=gltf.bufferViews[a.bufferView],size=a.type==='VEC3'?3:1
  const Type={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType]
  return new T.BufferAttribute(new Type(b,28+length+(v.byteOffset||0)+(a.byteOffset||0),size*a.count),size)
 }
 for(const part of gltf.meshes){
  const p=part.primitives[0],g=new T.BufferGeometry()
  g.setAttribute('position',attr(p.attributes.POSITION));g.setIndex(attr(p.indices));g.computeVertexNormals();g.computeBoundingBox()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.72,side:T.DoubleSide}))
  const d=catalogue.find(a=>a.id===part.name),n=d.name
  d.code=code(n);d.c=g.boundingBox.getCenter(new V())
  d.pelvis=/hip bone|sacrum/.test(n)
  d.spine=!!d.code||d.layer==='discs'||n==='sacrum'
  d.rib=/rib$|costal cartilage|sternum|manubrium|xiphoid/.test(n)
  d.lumbar=n.includes('lumbar')
  d.region=d.lumbar?'lower_back':d.code.startsWith('C')?'neck':d.code.startsWith('T')?'upper_back':n.includes('patella')?n.split(' ')[0]+'_knee':n.includes('hip bone')?n.split(' ')[0]+'_hip':d.c.y<.06?(d.c.x>0?'left':'right')+'_ankle_foot':''
  d.label=(d.code?d.code+' · ':'')+n.replace('disk','disc')+' ('+d.id+')'
  m.userData=d;m.name=d.id;m.matrixAutoUpdate=false
  m.ghost=new T.Mesh(g,new T.MeshBasicMaterial({color:0x8ee7ff,transparent:true,opacity:.13,depthWrite:false}))
  scene.add(m,m.ghost);meshes.push(m)
 }
}
function lookup(id){return meshes.find(m=>m.name===id||m.userData.code===id||m.userData.fma===id)}
function select(id){
 const m=lookup(id);if(!m)throw Error('Unknown structure')
 selected=m;$('pick').value=m.name
 const d=m.userData
 $('info').textContent=[d.fma,d.region,d.triangles.toLocaleString('en-GB')+' triangles'].filter(Boolean).join(' · ')
 for(const b of $('quick').children)b.classList.toggle('on',b.textContent===d.code)
 draw()
}
function rotate(point,angle,z=false){
 const {x,y,z:depth}=point
 return new M().makeTranslation(x,y,depth).multiply(z?new M().makeRotationZ(angle):new M().makeRotationX(angle)).multiply(new M().makeTranslation(-x,-y,-depth))
}
function pose(){
 const phase=frame*Math.PI/120, wave=(1-Math.cos(phase))/2
 const move=$('motion').selectedIndex, dance=move===3
 const bend=manual?.back??(move===0?wave*32:move===1?Math.sin(phase)*18:dance?Math.sin(phase*2)*12:0)
 const knee=manual?.knee??(move===2?wave*75:dance?wave*42:0)
 const chain=[new M()]
 for(const id of ['FJ3217','FJ3216','FJ3215','FJ3214','FJ3212']){
  chain.push(chain.at(-1).clone().multiply(rotate(lookup(id).userData.c,bend*Math.PI/900,move===1||dance)))
 }
 const shin=rotate(new V(.081,.371,.079),-knee*Math.PI/180)
 for(const m of meshes){
  const d=m.userData,y=d.c.y,n=d.name
  let i=d.lumbar?5-ordinal.indexOf(n.split(' ').at(-3)):y>1.05||(y>.55&&Math.abs(d.c.x)>.18)||d.rib||/humerus|radius|ulna|hand|carpal|finger|thumb|digit of hand/.test(n)?5:0
  if(d.pelvis||d.layer==='skin')i=0
  m.matrix.copy(chain[i]||chain[0])
  if(y<.33&&d.c.x>0)m.matrix.copy(shin)
  if(n==='left patella')m.matrix.copy(rotate(new V(.081,.371,.079),-knee*Math.PI/360))
  if(mode===5&&d.spine)m.matrix.elements[13]+=(y-1.14)*.55
  m.matrixWorldNeedsUpdate=true
 }
}
function draw(){
 if(!selected)return
 const aspect=canvas.clientWidth/canvas.clientHeight
 cam.left=-height*aspect/2;cam.right=-cam.left;cam.top=height/2;cam.bottom=-cam.top;cam.near=.01;cam.far=12
 cam.position.setFromSphericalCoords(4,Math.PI/2-pitch,yaw).add(centre);cam.lookAt(centre);cam.updateProjectionMatrix()
 pose()
 for(const m of meshes){
  const d=m.userData,mat=m.material
  const visible=mode===9?d.lumbar:mode===10?d.pelvis:mode===5?d.spine:mode===6?d.spine||d.pelvis:true
  m.visible=(isolated?isolated===m:visible)&&layers[d.layer]&&!hidden.has(m)&&!(d.layer==='skin'&&frame!==0)
  m.ghost.visible=compare&&m.visible&&d.layer!=='skin'&&!m.matrix.equals(m.ghost.matrix)
  if(!m.visible)continue
  const c=d.layer==='discs'?0x53cabb:d.layer==='cartilage'?0x65b9cb:d.layer==='skin'?0x83d3fa:mode===2?0xaadfff:mode===1?(d.pelvis?0xe69969:d.spine?0x58cebf:d.rib?0x94bdee:d.c.y<.8?0xd2b6ee:0xffe4ad):0xede3ca
  mat.color.set(m===selected?0xff9548:c)
  mat.emissive.set(m===selected?0x883400:mode===2?0x134b76:0x080603)
  mat.opacity=d.layer==='skin'?.14:d.rib?Number($('ribs').value)/100:1
  mat.transparent=mat.opacity<1;mat.depthWrite=!mat.transparent
  if(!mat.opacity)m.visible=false
 }
 axes.visible=mode===3;axes.position.copy(selected.userData.c).applyMatrix4(selected.matrix)
 $('frame').value=Math.round(frame);$('time').value=frame
 renderer.render(scene,cam)
}

function comparison(){
 for(const m of meshes){
  m.ghost.matrixAutoUpdate=false
  m.ghost.matrix.copy(m.matrix)
  m.ghost.matrixWorldNeedsUpdate=true
 }
 $('ghost').textContent='Compare saved'
 compare=true;$('ghost').classList.add('on')
 draw()
}
let raf
function stop(){cancelAnimationFrame(raf);playing=false;$('play').textContent='Play'}
function fit(m){
 centre.copy(m.userData.c).applyMatrix4(m.matrix)
 height=Math.max(.065,m.geometry.boundingBox.getSize(new V()).length()*1.55)
 draw()
}
function layer(k,v){
 if(!Object.hasOwn(layers,k))throw Error('Layer unavailable')
 layers[k]=v;$(k).classList.toggle('on',v);$(k).setAttribute('aria-pressed',v);draw()
}
function preset(i){
 for(const m of meshes){m.ghost.matrix.identity();m.ghost.matrixWorldNeedsUpdate=true}
 $('ghost').textContent='Compare neutral'
 stop();mode=i;frame=0;manual=null;isolated=null;hidden.clear();compare=false;$('ghost').classList.remove('on')
 $('preset').selectedIndex=i;$('heading').textContent=names[i]
 $('stage').style.background=i===2?'radial-gradient(#102d48,#030813)':i===3?'linear-gradient(#56778930 1px,transparent 1px),linear-gradient(90deg,#56778930 1px,transparent 1px),#122734':''
 $('stage').style.backgroundSize=i===3?'32px 32px':''
 for(const k of Object.keys(layers))layer(k,k==='skin'?i===4:k==='cartilage'?i!==1:true)
 $('ribs').value=i===8?25:100
 centre.set(0,i===9?.99:i===10?.85:i===5||i===6?1.14:.77,.08)
 height=i===9?.27:i===10?.54:i===5?1.37:i===6?.92:2.13
 yaw=i===9?1.12:i===6?2.7:i===7?1.55:.3;pitch=i===9?.18:0
 $('motion').selectedIndex=0
 select(i===10?'FJ3393':'L4')
 if(i===7)setFrame(120)
}
function setFrame(n){manual=null;frame=Math.max(0,Math.min(240,n));draw()}
let tick=0
function loop(now){
 if(!playing)return
 frame=(frame+Math.min(80,now-tick)*.06*speed)%240;tick=now;draw();raf=requestAnimationFrame(loop)
}
function play(name){
 if(name){const i=['bend','side_bend','left_knee','dance'].indexOf(name);if(i<0)throw Error('Unknown movement');$('motion').selectedIndex=i}
 manual=null;if(playing)return
 playing=true;$('play').textContent='Pause';tick=performance.now();raf=requestAnimationFrame(loop)
}
function gestures(){
 const pts=new Map()
 let tap=null
 function zoom(f){height=Math.min(5,Math.max(.025,height*f));draw()}
 function pan(x,y){
  centre.addScaledVector(new V(1,0,0).applyQuaternion(cam.quaternion),-x*height/canvas.clientHeight)
  centre.addScaledVector(new V(0,1,0).applyQuaternion(cam.quaternion),y*height/canvas.clientHeight)
 }
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);tap=pts.size===1?e:null
 }
 canvas.onpointermove=e=>{
  const old=pts.get(e.pointerId);if(!old)return
  const x=e.clientX-old.clientX,y=e.clientY-old.clientY
  if(tap&&Math.hypot(tap.clientX-e.clientX,tap.clientY-e.clientY)>4)tap=null
  pts.set(e.pointerId,e)
  if(pts.size===2){
   const other=[...pts.values()].find(v=>v!==e)
   const dist=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY))
   pan(x/2,y/2);zoom(dist(old)/dist(e))
  }else if(e.shiftKey||e.buttons===2)pan(x,y)
  else{yaw-=x*.009;pitch=Math.max(-1.5,Math.min(1.5,pitch+y*.009))}
  draw()
 }
 canvas.onpointercancel=e=>{pts.delete(e.pointerId);tap=null}
 canvas.onpointerup=e=>{
  pts.delete(e.pointerId);if(!tap)return
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
  const hit=ray.intersectObjects(meshes.filter(m=>m.visible&&m.userData.layer!=='skin'),false)[0]
  if(hit)select(hit.object.name)
  tap=null
 }
 $('minus').onclick=()=>zoom(1.25);$('plus').onclick=()=>zoom(.8)
}
function exportPose(){
 const data={unit:'metres',axes:'Y up, Z anterior',frame,illustrative:true,parts:meshes.filter(m=>m.visible).map(m=>({id:m.name,matrix:m.matrix.toArray()}))}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='pose.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function init(){
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 await Promise.all(packs.map(unpack))
 meshes.sort((a,b)=>a.userData.label.localeCompare(b.userData.label,'en',{numeric:true}))
 for(const m of meshes)$('pick').add(new Option(m.userData.label,m.name))
 for(const name of names)$('preset').add(new Option(name))
 $('preset').onchange=e=>preset(e.target.selectedIndex)
 for(const b of $('regions').children)b.onclick=()=>preset(+b.dataset.view)
 for(const k of ['bones','discs','cartilage','skin']){
  const b=document.createElement('button');b.id=k;b.textContent=k[0].toUpperCase()+k.slice(1);layers[k]=true;b.onclick=()=>layer(k,!layers[k]);$('layers').append(b)
 }
 for(let i=1;i<=5;i++){
  const b=document.createElement('button');b.textContent='L'+i;b.onclick=()=>{if(!lookup(b.textContent).visible)preset(9);select(b.textContent)};$('quick').append(b)
 }
 $('pick').onchange=e=>{const id=e.target.value;if(!lookup(id).visible){preset(0);layer(lookup(id).userData.layer,true)}select(id)}
 for(const [k,a] of Object.entries({front:0,back:Math.PI,side:Math.PI/2}))$(k).onclick=()=>{yaw=a;pitch=0;draw()}
 $('focus').onclick=()=>fit(selected)
 $('solo').onclick=()=>{isolated=selected;hidden.delete(selected);layer(selected.userData.layer,true);fit(selected)}
 $('hide').onclick=()=>{hidden.add(selected);isolated=null;draw()}
 $('restore').onclick=()=>preset(mode)
 $('ribs').oninput=draw;$('reset').onclick=()=>preset(0)
 $('ghost').onclick=()=>{compare=!compare;$('ghost').classList.toggle('on',compare);draw()}
 $('save').onclick=comparison;$('export').onclick=exportPose
 $('motion').onchange=()=>{stop();setFrame(0)}
 $('time').oninput=e=>{stop();setFrame(+e.target.value)}
 $('prev').onclick=()=>{stop();setFrame(Math.round(frame)-1)}
 $('next').onclick=()=>{stop();setFrame(Math.round(frame)+1)}
 $('slow').onclick=()=>{speed=speed===1?.5:1;$('slow').classList.toggle('on',speed===.5)}
 $('play').onclick=()=>playing?stop():play()
 gestures()
 new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);draw()}).observe(canvas)
 $('status').textContent='Drag to rotate · Pinch to zoom · Shift-drag to pan'
 preset(0)
 window.skeleton={selectBone:select,focus:id=>{const i={lumbar_spine:9,pelvis:10,spine:6,body:0}[id];if(i!==undefined)preset(i);else{select(id);fit(selected)}},
 isolate:id=>{if(id==='pelvis')return preset(10);select(id);$('solo').click()},
 setLayer:layer,setOpacity:(id,a)=>{if(id!=='rib_cage')throw Error('Only rib_cage supported');$('ribs').value=a*100;draw()},
 play,pause:stop,setFrame:n=>{stop();setFrame(n)},setJointAngle:(id,a)=>{
  if(!['left_knee','lumbar_spine'].includes(id)||!Number.isFinite(a))throw Error('Invalid joint or angle')
  stop();$('motion').selectedIndex=0;frame=0;manual??={}
  manual[id==='left_knee'?'knee':'back']=Math.max(0,Math.min(id==='left_knee'?90:35,a));layer('skin',false);draw()
 },reset:()=>preset(0),exportPose}
}
init().catch(e=>{$('status').textContent='Requires WebGL and gzip support. Try a current browser.';console.error(e)})
