async ({images,points,brief})=>{
 const imgs={}
 for(const [name,src] of Object.entries(images)){
  const i=new Image();i.src=src;await i.decode();imgs[name]=i
 }
 const canvas=document.createElement('canvas')
 canvas.width=1280;canvas.height=864
 const c=canvas.getContext('2d')
 const ink='#eef7ff',lime='#bdfa80',ice='#7bdbee',navy='#041224'
 const events=[[2,'start'],[5,'ankle'],[10.6,'walk24'],[14,'platform'],[16,'setup'],[18,'brand'],[20,'cell'],[22,'guide'],[25,'access']]
 const camera=[[0,640,380,1],[.65,640,380,1],[1.9,957,573,1.95],[2.48,957,573,1.95],[3.8,330,500,1.5],[4.96,330,500,1.5],[5,640,380,1],[6,640,380,1],[7.4,895,410,1.5],[8.15,895,410,1.5],[9.9,328,858,1.97],[10.59,328,858,1.97],[10.6,640,380,1],[12.1,640,380,1],[13.6,340,541,1.83],[15.9,340,541,1.83],[16.65,640,390,1],[17.15,640,390,1],[18,351,590,1.8],[19,351,634,1.8],[22,351,634,1.8],[23.6,351,741,1.8],[25.55,351,741,1.8],[26,640,380,1]]
 const labels=[[0,'DIGITAL ME','Select the left ankle'],[2.62,'DIGITAL ME','Open the 3D ankle study'],[5,'ANKLE','Follow the foot through one stride'],[8.2,'ANKLE','Choose “Build your own”'],[10.6,'PLATFORM','The Ankle template is already selected'],[12.4,'PLATFORM','Add setup for your practice'],[14.6,'PLATFORM','Choose a practice name'],[16.8,'AGILE CELL','Add an Agile Cell to maintain the site'],[18.9,'AGILE CELL','Let agents draft guides for clinician review'],[20.9,'AGILE CELL','Include accessibility checks'],[23,'BRIEF','Download the proposed scope'],[25.55,'BRIEF','Review the brief before making an enquiry']]
 const ease=x=>x*x*(3-2*x)
 function interp(rows,t){
  let next=rows.findIndex(r=>r[0]>t)
  if(next<0)return rows.at(-1).slice(1)
  const [a,...u]=rows[next-1], [b,...v]=rows[next]
  return u.map((x,j)=>x+(v[j]-x)*ease((t-a)/(b-a)))
 }
 function type(s,x,y,size,col=ink,wt=600){c.fillStyle=col;c.font=wt+' '+size+'px Arial';c.fillText(s,x,y)}
 const pointer=[[0,692,441]]
 for(const [t,key] of events){
  const [x,y]=points[key]
  if(key==='walk24')pointer.push([5.1,405,458],[7.7,812,570])
  if(key==='platform')pointer.push([10.65,241,452],[11.9,355,523])
  pointer.push([t-.23,x,y],[t+.28,x,y])
 }
 window.draw=t=>{
  let [cx,cy,z]=interp(camera,t)
  let name=['start','ankle','walk0','platform','setup','brand','cell','guide','access','finish'][events.filter(([s])=>t>=s).length]
  if(t>=5&&t<10.6)name='walk'+Math.min(24,Math.floor((t-5)*7))
  c.fillStyle=navy;c.fillRect(0,0,1280,864)
  c.save();c.beginPath();c.rect(0,0,1280,760);c.clip()
  c.translate(640,380);c.scale(z,z);c.translate(-cx,-cy)
  c.drawImage(imgs[name],0,0)
  c.restore()
  const [a,b]=interp(pointer,t),x=640+(a-cx)*z,y=380+(b-cy)*z
  const hit=events.find(([s])=>Math.abs(s-t)<.31)
  if(t<25.55){
   c.save();c.translate(x,y)
   c.fillStyle='#bdfa8028';c.beginPath();c.arc(0,0,23,0,7);c.fill()
   if(hit){const f=(t-hit[0]+.31)/.62;c.strokeStyle=lime;c.globalAlpha=1-f;c.lineWidth=4;c.beginPath();c.arc(0,0,12+f*45,0,7);c.stroke();c.globalAlpha=1}
   c.fillStyle='white';c.strokeStyle='#031128';c.lineWidth=2.5
   const path=new Path2D('M0 0 L4 32 L12 24 L19 37 L26 33 L18 21 L30 20 Z');c.fill(path);c.stroke(path)
   c.restore()
  }
  if(t>=25.55){
   c.save();c.globalAlpha=Math.min(1,(t-25.55)*2)
   c.fillStyle='#061829';c.fillRect(0,0,1280,760)
   type('SOVEREIGN HEALTH    /    EXAMPLE BRIEF',82,92,22,lime)
   type('Willow Physio',78,188,74)
   type('Ankle website  +  Agile Cell',82,248,36,ice)
   let rows=[['01   Website','3D ankle study with practice branding and setup'],['02   Agile Cell','Site care, guide drafting and accessibility checks'],['03   Approval','A clinician approves each guide before publication.']]
   rows.forEach(([key,desc],j)=>{let y=350+j*99;c.fillStyle='#254055';c.fillRect(82,y-49,1114,1);type(key,82,y,24,lime);type(desc,372,y,27,ink,400)})
   type('No access to patient records. No enquiry sent.',82,682,25,ice)
   c.restore()
  }
  const [,stage,caption]=labels.filter(([s])=>t>=s).at(-1)
  c.fillStyle='#0d2235';c.fillRect(0,760,1280,104);c.fillStyle=lime;c.fillRect(0,760,t/30*1280,4)
  type(stage,30,823,23,lime);type(caption,240,824,31)
  type('DEMO',1172,821,18,ice)
  return canvas.toDataURL('image/jpeg',.93).split(',')[1]
 }
}
