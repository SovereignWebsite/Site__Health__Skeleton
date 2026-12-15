const menus={
 health:[['Digital Me','#digital-me'],['Check-up','google/'],['How it works','how-it-works/'],['Privacy','privacy/']],
 metrics:[['Records','records/'],['Demo','records/?demo=1'],['My Drive','!'],['Privacy','privacy/']],
 supplements:[['Daily log','supplements/'],['Products','products/'],['Ingredients','ingredients/'],['Privacy','privacy/']],
 skeleton:[['Motion Atlas','experiments/atlas/'],['Layers','experiments/atlas-01/'],['Shoulder','#shoulder'],['Lumbar spine','#spine'],['Knee VR','#knee']],
 simulation:[['Running','#simulation'],['Walking','#tour'],['Study notes','!']],
 elbow:[['Joint guide','start/'],['Arm swing','!'],['Full stride','#tour'],['Site agents','agents/']],
 ankle:[['Joint guide','start/'],['Foot motion','!'],['Full stride','#tour'],['Site agents','agents/']]
}
const guides={
 health:['Compare two visits','In this fictional example, Sam marked the left ankle on Monday and again on Friday. Open the sample visit to explore the chart and table. Reloading clears the sample.','On the live site, review 18 answers and body-map notes before saving. Sign in with Google to keep the encrypted check-ups in a spreadsheet in your own Drive.','Choose your follow-up questions and give patients a body map they can revisit between appointments.'],
 metrics:['Find a past reading','Imagine a folder with a scan from May and a measurement from June. A dated index helps you find the original document.','The live site stores records in a folder in your own Google Drive. Try its demo before connecting your account.','Give patients a record of measurements and documents organised for your specialty.'],
 supplements:['From label to log','In a sample week, Alex adds a product, photographs its label and ticks off the days they took it.','The live log keeps the list and photos in your Google Drive. Use the ingredient index to explore what is listed on a label.','Adapt the product list and daily log for the conversations you have during a review.'],
 skeleton:['Follow L4','Open Spine and pause. Turn the model to see the highlighted vertebra from the side. Drag the slider to follow it through one stride.','The surface and bones share a walking sequence in the tour. Knee VR uses a separate reference model. Neither represents a patient.','Build an interactive anatomy lesson around the structures you explain most often.'],
 simulation:['Compare the same phase','Pause the run at a quarter stride. Switch to Skeleton to see the walk at the same point in its cycle.','The two sequences use different motion-capture trials. A difference in the poses cannot tell us what caused it.','Pair a movement study with its assumptions, evidence and limitations for your teaching team.'],
 elbow:['Watch the arm swing','Pause the arm, turn it sideways and advance the slider. Follow the forearm relative to the upper arm.','Switch to Skeleton to keep the same point in the walk and see the opposite leg. This is an illustrative motion, without measured joint loads.','Create a guided elbow lesson with your own explanations and movements.'],
 ankle:['Follow the left foot','Pause and turn the foot to the side. Scrub slowly to see the heel lift. The highlighted talus sits between the lower leg and the foot.','Open the walking tour to see the rest of the body during that step. The animation does not measure force or predict injury.','Give your practice a walking demonstration with close-ups and notes for each phase.']
}
function localPage(site,name,origin){
 const nav=el('local'),[title,one,two,pitch]=guides[site]
 nav.replaceChildren()
 const add=(label,path)=>{
   const link=document.createElement('a')
   link.textContent=label
   if(path==='!'){
     link.href='#notes'
     link.onclick=e=>{e.preventDefault();el('notes').focus()}
   }else if(path.startsWith('#'))link.href=path
   else {link.href=origin+path;link.target='_blank';link.rel='noopener'}
   nav.append(link)
 }
 add(name,'#'+site)
 menus[site].forEach(pair=>add(...pair))
 const platformLink=document.createElement('a')
 platformLink.id='platformLink'
 platformLink.textContent='Build your own →'
 el('buildSlot').replaceChildren(platformLink)
 el('guideTitle').textContent=title
 el('noteA').textContent=one
 el('noteB').textContent=two
 if(current==='simulation'){
  const primary=document.querySelector('.primary'),minor=document.querySelector('.minor')
  primary.textContent='Compare walking →';primary.href='#skeleton';primary.target='_self'
  minor.textContent='Study notes';minor.href='#notes';minor.target='_self'
  minor.onclick=e=>{e.preventDefault();el('notes').focus()}
 }else document.querySelector('.minor').onclick=null
}
const sites = [
 ['Health','Personal check-up','Your health,','over time.', 'Mark a change on your body map. Compare visits over time and keep your check-ups in your own Google Drive.', 'Start a check-up','google/','Try a sample visit','visit/','Your check-ups over time',[1,2,3]],
 ['Metrics','Health records','Your records,','in one place.', 'Keep your readings and documents together in your own Google Drive. Find a past result when you need it.', 'Open my records','records/','Try the demo','records/?demo=1','Readings and documents',[0,2,4]],
 ['Supplements','Daily log','What did you','take today?', 'Save a photo of each label and keep a daily record of your supplements in your own Google Drive.', 'Open my log','supplements/','Try the demo','supplements/?demo=1','Your daily supplement log',[0,1,3]],
 ['Skeleton','Interactive anatomy','Your body','in motion.', 'Rotate the skeleton, isolate a vertebra or slow a running stride to see how the bones move together.', 'Explore in 3D','experiments/atlas/','Try the layer view','experiments/atlas-01/','Explore the bones in 3D',[4,5,6]],
 ['Simulation','Movement studies','What changes','with each step?', 'Pause a running stride. Switch to walking at the same point in the cycle to compare the position of the arms and legs.', 'Explore studies','runs/','View the first study','runs/h1-tier-a/','Compare movement studies',[3,6,5]],
 ['Elbow','Joint guide','The elbow','in motion.', 'Explore the connection between the upper arm and forearm. Follow a bend, then look at the movement in the whole skeleton.', 'Open elbow guide','start/','Explore the skeleton','@3','The arm and forearm',[3,6,4]],
 ['Ankle','Joint guide','From heel','to toe.', 'Explore the ankle and foot, then follow the movement up through the knee and hip in the full skeleton.', 'Open ankle guide','start/','Explore the skeleton','@3','The foot and lower leg',[3,4,5]]
]
const family = el('family')
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let wantsMotion = !reduceMotion.matches
let kneeTime = 0
let stride = .16
const siteNames = sites.map(site=>site[0].toLowerCase())
const captions = {
  shoulder:'Left shoulder · Drag to turn, scrub to follow the arm.',
  tour:'Digital Me',
  health:'Drag to turn. Select the left knee, elbow, ankle or back to explore.',
  metrics:'Digital Me · Select a marker to identify a body region.',
  supplements:'Digital Me · A personal log accompanies your body map.',
  skeleton:'Walking · Drag to rotate or scrub through a stride.',
  simulation:'Running · Follow one stride in slow motion.',
  spine:'Back view · L4 highlighted during walking.',
  ankle:'Left ankle · Follow the foot through a walking stride.',
  elbow:'Left elbow · Follow the arm swing during walking.',
  knee:'Knee VR · Separate left knee reference, illustrative flexion.'
}
for (const [label] of sites) {
  const link = document.createElement('a')
  link.href = '#'+label.toLowerCase()
  link.textContent = label
  family.append(link)
}
function menu(open) {
  family.classList.toggle('open',open)
  el('menu').setAttribute('aria-expanded',String(open))
}
el('menu').onclick=()=>menu(!family.classList.contains('open'))
family.onclick=()=>menu(false)
document.onkeydown=event=>{if(event.key==='Escape') menu(false)}
const bodyView=()=>['health','metrics','supplements'].includes(current)
function stop(){
  cancelAnimationFrame(requestId)
  requestId=null
  el('play').textContent=bodyView()?'Rotate':'Play'
}
function pause(){
  wantsMotion=false
  stop()
}
function seekTour(t){
 time=t
 phase=(.12+t*3.6/cycle.seconds)%1
 drawModel()
}
function advance(now){
  const elapsed=Math.min(100,now-lastTime)/1000
  lastTime=now
  if(current==="tour"){seekTour(Math.min(1,time+elapsed/9));if(time>=1){pause();return}}
  else if(bodyView()) turnBody((twinState.angle+elapsed*16)%360)
  else {
    if(current==='knee'){
      kneeTime+=elapsed*Math.PI/2
      phase=(1-Math.cos(kneeTime))/2
    } else phase=(phase+elapsed*.42/cycle.seconds)%1
    drawModel()
  }
  requestId=requestAnimationFrame(advance)
}
function play(){
  if(requestId || document.hidden || (!bodyView() && !ready)) return
  if(current==="tour"&&time>=1)seekTour(0)
  wantsMotion=true
  lastTime=performance.now()
  kneeTime=Math.acos(1-phase*2)
  el('play').textContent='Pause'
  requestId=requestAnimationFrame(advance)
}
el('play').onclick=()=>requestId?pause():play()
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) stop()
  else if(wantsMotion) play()
})
reduceMotion.onchange=()=>{if(reduceMotion.matches)pause()}
el('progress').oninput=()=>{pause();if(current==='tour')return seekTour(el('progress').value/100);phase=el('progress').value/100;drawModel()}
function angle(){
  return {tour:0,knee:-.7,spine:Math.PI,ankle:1.24,elbow:1.35}[current]??1.02
}
el('reset').onclick=()=>{
  pause()
  yaw=angle()
  if(current==='tour'&&ready)return seekTour(0)
  phase=current==='knee'?0:.16
  if(bodyView()){
    twinState.shape=el('shape').value='neutral'
    twinState.size=el('size').value='regular'
    turnBody(journal()&&region==='lower_back'?160:24)
  } else drawModel()
}
let drag
el('model').onpointerdown=e=>{
 drag=[e.clientX,yaw]
 el('model').setPointerCapture(e.pointerId)
}
el('model').onpointermove=e=>{
 if(!drag) return
 yaw=drag[1]+(drag[0]-e.clientX)*.012
 drawModel()
}
el('model').onlostpointercapture=()=>{drag=null}
el('model').onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   yaw+=e.key==='ArrowRight'?.2:-.2
   drawModel()
 }
}
el('twin').addEventListener('pointerdown',pause)
el('twin').addEventListener('keydown',pause)
function render(){
  stop()
  if(current && !bodyView() && current!=='knee') stride=phase
  const key=location.hash.slice(1)
  route=key
  const page=platform()?key.slice(9)||'ankle':key
  current=Object.hasOwn(captions,page)&&(!platform()||Object.hasOwn(offer,page))?page:'health'
  const site=current==='tour'?'health':['knee','spine','shoulder'].includes(current)?'skeleton':current
  const [name,category,title,ending,copy,action,path,alternative,second]=sites[siteNames.indexOf(site)]
  const origin='https://'+(site==='health'?'':site+'.')+'health.sovereignweb.site/'
  const knee=current==='knee'
  const spine=current==='spine'
  document.title=(knee?'Knee':spine?'Spine':name)+' | Sovereign Health'
  for(const link of family.children) {
    if(link.hash==='#'+site) link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  document.querySelector('.kicker').textContent=knee||spine?'Anatomy study':category
  document.querySelector('h1').innerHTML=knee?'Inside the<br><em>left knee.</em>':spine?'Your spine<br><em>as you walk.</em>':title+'<br><em>'+ending+'</em>'
  el('intro').textContent=knee?'Turn the joint and move the slider to follow the kneecap as the knee bends.':spine?'Watch the highlighted vertebra as the pelvis moves. Pause at any point and turn the model to see the same step from another angle.':copy
  const primary=document.querySelector('.primary')
  primary.href=knee?'https://knee-vr.learn.sovereignweb.site/explore/':origin+path
  primary.textContent=(knee?'Explore Knee VR':action)+' ↗'
  const minor=document.querySelector('.minor')
  minor.href=second==='@3'?'https://skeleton.health.sovereignweb.site/experiments/atlas/':origin+second
  minor.textContent=alternative
  if(current==='tour'){
   document.querySelector('.kicker').textContent='Digital Me   /   Motion study'
   document.querySelector('h1').innerHTML='Inside<br><em>one stride.</em>'
   el('intro').textContent='Follow the left foot from a whole-body view to the ankle. The same walking sequence continues as the surface peels away.'
   primary.href='#ankle';primary.target='_self';primary.textContent='Explore the ankle →'
   minor.href='#skeleton';minor.target='_self';minor.textContent='Full skeleton'
  }else primary.target=minor.target='_blank'
  localPage(site,name,origin)
  el('source').href=origin
  el('source').textContent='Visit '+name+' ↗'
  el('caption').textContent=captions[current]
  compose(site)
  if(current==='simulation'&&!platform()){
   el('source').href='#tour';el('source').target='_self';el('source').textContent='Walking tour →'
  }else el('source').target='_blank'
  const twinVisible=bodyView()
  const token=++loadingId
  ready=false
  el('loading').hidden=true
  el('twin').hidden=el('callout').hidden=el('bodyControls').hidden=!twinVisible
  el('model').hidden=el('motionControls').hidden=twinVisible
  el('play').disabled=el('progress').disabled=!twinVisible
  el('progress').setAttribute('aria-label',current==='tour'?'Walking tour':knee?'Knee flexion':'Stride position')
  for(const button of document.querySelectorAll('button[data-view]')){
    button.setAttribute('aria-pressed',String(button.dataset.view===current))
  }
  yaw=angle()
  time=0
  phase=current==="tour"?.12:knee ? .38 : stride
  stop()
  if(twinVisible){
    twin.draw(twinState)
    if(wantsMotion&&!journal())play()
  } else activateModel(knee?'knee':'walk',token)
  if(!reduceMotion.matches)el('exhibit').animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:340})
  window.scrollTo(0,0)
}
for(const button of document.querySelectorAll('button[data-view]')){
  button.onclick=()=>location.hash==='#'+button.dataset.view?render():location.hash=button.dataset.view
}
const studies={
 left_ankle_foot:['Left ankle','ankle',[6,4,2],['Stiff during the first walk.','Easier on level ground.','Comfortable on the stairs.']],
 left_knee:['Left knee','knee',[5,3,4],['Noticed this on the stairs.','Walked to the shops.','Stiff after sitting.']],
 lower_back:['Lower back','spine',[3,5,2],['Short walk before work.','Long afternoon at my desk.','Took more breaks today.']],
 left_shoulder:['Left shoulder','shoulder',[4,2,3],['Felt stiff reaching up.','A little easier this morning.','Noticed it carrying a bag.']],
 left_elbow:['Left elbow','elbow',[2,3,1],['Stiff first thing.','Long day typing.','Barely noticed it today.']]
}
let region='left_knee',visit=2,route
const offer={
 health:['Digital Me','A personal check-up with a body map and example visits.'],
 metrics:['Health metrics','An index of dated readings and documents.'],
 supplements:['Supplements','A daily log with product labels and ingredients.'],
 skeleton:['Skeleton','A rotating skeleton and an illustrated walking sequence.'],
 shoulder:['Shoulder','A guided view of the shoulder during arm swing.'],
 ankle:['Ankle','A close-up of the left foot during a walking cycle.'],
 knee:['Knee','An interactive knee with illustrative flexion and tissue layers.'],
 spine:['Spine','A walking study with the fourth lumbar vertebra highlighted.'],
 elbow:['Elbow','A guided study of the forearm in motion.'],
 simulation:['Simulation','A comparison of the walk and run reference cycles.']
}
const platform=()=>route==='platform'||route?.startsWith('platform-')
const journal=()=>route==='digital-me'
function setStudy(id){
 if(!Object.hasOwn(studies,id))return
 region=id
 twinState.selected=id
 const [name,view,values,entries]=studies[id]
 el('region').textContent=el('area').textContent=name
 el('zoom').href='#'+view
 el('zoom').textContent='Explore '+name.toLowerCase()+' in 3D →'
 el('entry').textContent='“'+entries[visit]+'”'
 for(const b of el('regions').children)b.setAttribute('aria-pressed',String(b.value===region))
 el('visits').replaceChildren()
 values.forEach((value,i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-pressed',String(visit===i))
  b.innerHTML='<span>'+['03','10','17'][i]+' Nov</span><b>'+value+'</b><i style="width:'+value*10+'%"></i>'
  b.onclick=()=>{visit=i;setStudy(region);el('visits').children[i].focus()}
  el('visits').append(b)
 })
 turnBody(id==='lower_back'?160:22)
}
for(const [id,[name]] of Object.entries(studies)){
 const b=document.createElement('button')
 b.textContent=name.replace('Left ',''); b.value=id
 b.onclick=()=>{pause();setStudy(id)}
 el('regions').append(b)
}
for(const [key,[label]] of Object.entries(offer))el('template').add(new Option(label,key))
el('template').onchange=()=>location.hash='platform-'+el('template').value
function brief(){
 const [label,description]=offer[current]
 const parts=['Sovereign Health   /   '+label+'\n\n'+description]
 const setup=el('options').children[1].getAttribute('aria-pressed')==='true'
 const cell=el('options').children[2].getAttribute('aria-pressed')==='true'
 el('sitePlan').hidden=!setup
 el('cellPlan').hidden=!cell
 el('receipt').hidden=true
 const practice=setup?document.querySelector('#brands [aria-pressed=true]').textContent:'Sovereign Health'
 const jobs=[...document.querySelectorAll('#roles [aria-pressed=true]')].map(b=>b.textContent)
 const review=jobs.includes('Draft guides')?'A clinician approves each guide before publication.':'A named person approves changes before release.'
 el('approval').textContent=review+' No patient record access.'
 el('sample').textContent=practice+' / '+label
 if(setup)parts.push('Practice — '+practice+' (example brand)')
 if(cell)parts.push('Responsibilities — '+(jobs.join(', ')||'To agree')+'\n'+el('approval').textContent)
 if(setup)parts.push('Setup — agree branding, content, hosting, accessibility and pre-launch review with the practice.')
 if(cell)parts.push('Agile Cell — assign people and agents to maintain the site. Define permitted actions, approval gates and escalation in Risk Mandate Agent Behaviour Policies.')
 parts.push('Agree clinical review, data handling, costs and ownership before launch. No patient information requested.')
 el('scope').textContent=['Template',setup&&'setup',cell&&'ongoing operation'].filter(Boolean).join(' + ')+' · No details sent.'
 el('one').textContent=description
 el('two').textContent=setup?'We plan the content, apply your branding and agree where the site runs. Your team reviews it before launch.':'Your team handles branding, hosting and launch.'
 el('operate').textContent=cell?'An Agile Cell of people and AI agents maintains your site. Risk Mandate policies define access, permitted changes and human approval.':'Your team maintains the site and reviews changes.'
 return parts.join('\n\n')
}
for(const b of el('brands').children)b.onclick=()=>{
 for(const sibling of el('brands').children)sibling.setAttribute('aria-pressed',String(sibling===b))
 brief()
}
for(const b of document.querySelectorAll('#options button, #roles button'))b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));brief()}
el('saveBrief').onclick=()=>{
 const a=document.createElement('a')
 a.download='Sovereign-Health-'+current+'.txt'
 const summary=brief()
 a.href=URL.createObjectURL(new Blob([summary],{type:'text/plain'}))
 a.click()
 el('receipt').textContent='Brief prepared · '+a.download
 el('receipt').hidden=false
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function compose(site){
 const pro=platform(),me=journal()
 const show=(id,on)=>el(id).hidden=!on
 const local=el('local')
 const heading=document.querySelector('h1')
 const set=(k,h,p)=>{
  document.querySelector('.kicker').textContent=k
  heading.innerHTML=h
  el('intro').textContent=p
 }
 document.body.dataset.screen=pro?'platform':me?'diary':'home'
 show('diary',me);show('builder',pro)
 document.querySelector('.copy .actions').hidden=pro||me
 document.querySelector('.choices').hidden=pro||me
 el('family').hidden=el('menu').hidden=pro
 show('briefNotes',pro)
 show('notes',!pro&&!me)
 show('platformLink',!pro)
 show('backHub',pro)
 show('patient',site==='health'&&!pro)
 el('platformLink').href='#platform-'+(Object.hasOwn(offer,current)?current:'health')

 if(pro){
  document.title='Sovereign Health Platform · '+offer[current][0]
  local.replaceChildren()
  for(const [label,id] of [['Platform','builder'],['Templates','template'],['Setup','options'],['Agile Cells','briefNotes'],['How it works','underneath'],['Risk Mandate','governance']]){
   const link=document.createElement('a')
   link.href='#'+id;link.textContent=label
   link.onclick=e=>{e.preventDefault();el(id).focus();el(id).scrollIntoView({block:'center'})}
   local.append(link)
  }
  set('Sovereign Health Platform','Build your<br><em>practice site.</em>','Start with a working example. Choose what your team runs and where you want help.')
  el('template').value=current
  el('sample').textContent=offer[current][0]+'   /   Live preview'
  el('openExample').href='#'+current
  el('source').textContent='Contact Risk Mandate ↗'
  el('source').href='https://riskmandate.ai/contact.html'
  brief()
 }else if(me){
  document.title='Digital Me | Sovereign Health'
  set('Sam   /   Fictional visits','Digital <em>Me.</em>','Select an area, then a date to compare Sam’s notes. Higher scores mean more stiffness.')
  setStudy(region)
  el('caption').textContent='Larger circles show higher scores · Fictional visits.'
 }else if(current==='health'){
  set('Personal health hub','How are you<br><em>feeling today?</em>','Explore a body map, compare check-ups and keep your own record in Google Drive.')
  const a=document.querySelector('.copy .primary')
  a.href='#digital-me';a.target='_self';a.textContent='Try Digital Me →'
  const m=document.querySelector('.copy .minor')
  m.href='https://health.sovereignweb.site/google/';m.textContent='Start a check-up ↗'
  el('caption').textContent='Choose a highlighted area to open a 3D study.'
 }else if(current==='shoulder'){
  set('Anatomy study','Shoulder<br><em>in motion.</em>','Follow the left upper arm as it swings. The shoulder blade moves with the trunk in this simplified rig.')
  document.title='Shoulder | Sovereign Health'
  el('guideTitle').textContent='Left shoulder'
  el('noteA').textContent='Rotate to compare the highlighted upper arm with the shoulder blade and collarbone.'
  el('noteB').textContent='This study illustrates the arm swing. It does not model independent shoulder blade motion.'
 }
 show('sample',pro)
 if(!pro&&site!=='health'){
  const link=document.createElement('a')
  link.href='#digital-me';link.textContent='Digital Me'
  local.append(link)
 }
}

el('creditsLink').onclick=e=>{e.preventDefault();el('credits').open=true;el('credits').scrollIntoView()}
window.addEventListener('hashchange',render)
render()
