async ({images,events})=>{
 const frames={}
 for(const [k,src] of Object.entries(images)){
  const image=new Image();image.src=src;await image.decode();frames[k]=image
 }
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=1280;canvas.height=864
 const lime='#bafa83',blue='#84deec',dark='#051329'
 const text=(msg,x,y,sz,col='white',bold=600)=>{
  c.fillStyle=col;c.font=bold+' '+sz+'px Arial';c.fillText(msg,x,y)
 }
 const captions=[
 [0,'WELLNESS','Start a quick check-in'],[1.4,'CHECK-UP','Record sleep, energy and stress'],[5,'CHECK-UP','Review the three answers'],[6.5,'MY DATA','Compare with a fictional previous visit'],
 [7.7,'MY DATA','Include sleep and energy. Leave stress out.'],[10.3,'MY DATA','Choose Claude or ChatGPT'],[11.9,'MY DATA','Download the selected answers and a prompt'],
 [13.4,'YOUR DRIVE','How the live record and an export differ'],[14.55,'MY DATA','A clinician starts with the public template'],
 [16,'PLATFORM','Name the practice'],[18.55,'BRANDING','Choose the practice colour'],[20.2,'LANGUAGE','Switch the patient view to Portuguese'],[22.5,'QUESTIONS','Rewrite the sleep question'],[24.75,'AGILE CELL','Add guide drafting and accessibility checks'],
 [28.4,'AGILE CELL','A clinician approves publication'],[29.5,'PLATFORM','Export the configuration without any answers'],[31.4,'PREVIEW','Open the customised check-up'],[32.5,'WELLNESS','A new practice, ready for a fictional visit']
 ]
 const cam=[[0,640,380,1],[.8,640,380,1],[1.9,914,372,1.7],[5.3,914,394,1.7],[5.98,640,380,1],[6.8,640,380,1],[7.95,918,355,1.71],[10,918,355,1.71],[12,914,475,1.73],[13.35,914,475,1.73],[14.52,930,575,1.82],[15.99,930,575,1.82],[16,640,380,1],[16.8,640,380,1],[17.95,365,263,1.72],[19.65,365,263,1.72],[20.8,640,380,1],[21.35,640,380,1],[22.1,908,332,1.64],[22.55,908,332,1.64],[23.46,640,380,1],[23.86,640,380,1],[24.52,899,347,1.6],[24.86,899,347,1.6],[25.95,357,470,1.77],[30,357,494,1.77],[31.25,640,380,1],[36,640,380,1]]
 const cursor=[[0,615,408]]
 for(const [t,key,x,y] of events)cursor.push([t-.25,x,y],[t+.28,x,y])
 function tween(rows,t){
  const j=rows.findIndex(v=>v[0]>t)
  if(j<0)return rows.at(-1).slice(1)
  const a=rows[j-1],b=rows[j],f=(t-a[0])/(b[0]-a[0])
  return a.slice(1).map((v,i)=>v+(b[i+1]-v)*f*f*(3-2*f))
 }
 window.draw=sec=>{
  const card=sec>=13.4&&sec<19.4,t=sec<13.4?sec:sec<19.4?13.4:sec-6
  const [cx,cy,z]=tween(cam,t)
  const key=events.find(e=>e[0]>t)?.[1]||'final'
  c.fillStyle=dark;c.fillRect(0,0,1280,864)
  c.save();c.translate(640,380);c.scale(z,z);c.translate(-cx,-cy);c.drawImage(frames[key],0,0);c.restore()
  if(t<32.1){
   const [x,y]=tween(cursor,t)
   c.save();c.translate(640+(x-cx)*z,380+(y-cy)*z)
   c.fillStyle='#fe9d3f44';c.beginPath();c.arc(0,0,24,0,7);c.fill()
   const hit=events.find(e=>Math.abs(e[0]-t)<.27)
   if(hit){c.strokeStyle='#fc8d31';c.lineWidth=4;c.beginPath();c.arc(0,0,18+65*(t-hit[0]+.27),0,7);c.stroke()}
   c.fillStyle='white';c.strokeStyle=dark;c.lineWidth=2.5
   const path=new Path2D('M0 0 L4 32 L12 24 L19 37 L26 33 L18 21 L30 20 Z');c.fill(path);c.stroke(path);c.restore()
  }
  if(card){
   c.fillStyle=dark;c.fillRect(0,0,1280,864)
   text('SOVEREIGN HEALTH    /    DATA CONTROL',75,90,22,lime)
   text('Your record. Your choice.',72,184,68)
   ;[['01','Google Drive','The live check-up encrypts answers before saving.'],['02','Selected report','This demo creates a readable copy of two answers.'],['03','Claude or ChatGPT','Review the file before attaching it to a chat.']].forEach(([num,title,copy],i)=>{
    c.globalAlpha=Math.min(1,Math.max(0,(sec-13.4-i*.75)*3))
    const y=300+108*i;c.fillStyle='#244163';c.fillRect(75,y-52,1130,1)
    text(num,75,y,24,lime);text(title,150,y,28,blue);text(copy,451,y,27,'white',400)
   })
   c.globalAlpha=1;text('No account connected. No answers sent.',75,669,27,lime)
  }
  const [,stage,label]=captions.filter(x=>t>=x[0]).at(-1)
  c.fillStyle='#0e2642';c.fillRect(0,760,1280,104);c.fillStyle=lime;c.fillRect(0,760,1280*sec/42,5)
  text(stage,32,823,22,lime);text(label,244,824,30);text('DEMO',1172,822,18,blue)
  return canvas.toDataURL('image/jpeg',.93).split(',')[1]
 }
}
