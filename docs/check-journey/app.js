const $=id=>document.getElementById(id)
const escapeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const logo='<span class="logo">'+[0,30,60,90,120,150].map(n=>'<i style="transform:rotate('+n+'deg)"></i>').join('')+'</span>'
let cfg=structuredClone(defaults),lang=cfg.defaultLocale,mode='quick',answers={},chosen=new Set(),agent='ChatGPT',index=0
const L=()=>cfg.locales[lang], C=()=>L().copy
const qs=()=>mode==='full'?cfg.bank:cfg.questions
const main=document.querySelector('main')
function put(sel,html){document.querySelector(sel).innerHTML=html}
function download(file,data){
 const a=document.createElement('a')
 a.download=file;a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function languages(){
 return '<select id="lang" aria-label="Language">'+Object.entries(cfg.locales).map(([k,v])=>'<option value="'+escapeText(k)+'" '+(lang===k?'selected':'')+'>'+escapeText(v.label)+'</option>').join('')+'</select>'
}
function shell(pro=false){
 const c=C()
 document.documentElement.lang=pro?'en':lang
 document.documentElement.dir=pro?'ltr':L().direction
 document.body.className=pro?'pro':''
 document.body.style.setProperty('--accent',pro?'#bafa83':cfg.brand.colour)
 put('header','<div class="mark">'+logo+escapeText(pro?studio.name:cfg.brand.name)+'</div><div class="row">'+(pro?'<span class="tag">'+studio.eyebrow+'</span><button id="open">'+studio.load+'</button><input hidden type="file" id="upload" accept=".json">':'<b>'+c.wellness+'</b>'+languages())+'</div>')
 put('footer',pro?'<span>'+studio.sub+'</span><button id="try">'+studio.try+' →</button>':'<span>'+c.sample+'</span><span>'+c.invite+'　<button class="link" id="build">'+c.own+' →</button></span>')
 if(!pro){
  $('lang').onchange=e=>{lang=e.target.value;render()}
  $('build').onclick=()=>{answers={};chosen.clear();mode='quick';index=0;builder();scrollTo(0,0)}
 }
}
function options(preview=false){
 return cfg.questions.map((q,i)=>'<span class="question">'+escapeText(q.text[lang])+'</span><div class="opts">'+q.options.map((v,j)=>'<button '+(preview?'disabled':'id="q'+i+'_'+j+'"')+' aria-pressed="'+(!preview&&answers[q.id]===v)+'">'+new Intl.NumberFormat(lang).format(v)+'</button>').join('')+'</div>').join('')
}
function form(){
 shell()
 const c=C(),full=mode==='full'
 main.innerHTML='<section><div class="tag">'+c.wellness+'　/　'+c.demo+'</div><h1>'+c.title+'</h1><p>'+escapeText(L().intro)+'</p><div class="rail"><button id="quick" aria-pressed="'+!full+'">'+c.quick+'</button><button id="full" aria-pressed="'+full+'">'+c.full+'</button></div><div class="note"><b>'+c.control+'</b><p class="small">'+c.hint+'</p></div></section><section class="card"><div class="row"><h2>'+escapeText(L().title)+'</h2><span class="tag" id="count"></span></div><div id="form"></div><button id="review" class="primary">'+c.send+' →</button></section>'
 for(const m of ['quick','full'])$(m).onclick=()=>{if(mode!==m){mode=m;answers={};chosen.clear();form()}}
 const sync=()=>{
  $('count').textContent=Object.keys(answers).length+' / '+qs().length
  $('review').disabled=!Object.keys(answers).length||!!main.querySelector('input:invalid')
 }
 if(!full){
  $('form').innerHTML=options()
  cfg.questions.forEach((q,i)=>q.options.forEach((v,j)=>$('q'+i+'_'+j).onclick=e=>{
   answers[q.id]=v
   for(const b of e.target.parentElement.children)b.setAttribute('aria-pressed',String(b===e.target))
   sync()
  }))
 }else{
  let last
  cfg.bank.forEach(q=>{
   if(last!==q.section){
    const h=document.createElement('h2');h.className='output';h.textContent=L().sections?.[q.section]||q.section;$('form').append(h);last=q.section
   }
   const label=document.createElement('label');label.className='question';label.textContent=q.text[lang]
   const field=document.createElement(q.type==='number'?'input':'select')
   field.style.cssText='width:100%;margin:6px 0 12px'
   if(q.type==='number')Object.assign(field,{type:'number',min:q.min,max:q.max,step:q.step||1,placeholder:q.min+' – '+q.max})
   else{
    field.add(new Option(c.skip,''))
    const vals=q.type==='boolean'?[c.yes,c.no]:q.type==='scale'?[1,2,3,4,5]:q.options.map(o=>L().choices?.[o.value]||o.label)
    vals.forEach((v,j)=>field.add(new Option(v,String(j))))
   }
   field.value=answers[q.id]??''
   field.oninput=()=>{if(field.value==='')delete answers[q.id];else answers[q.id]=field.value;sync()}
   label.append(field);$('form').append(label)
  })
  main.style.alignItems='start'
 }
 if(!full)main.style.alignItems=''
 sync()
 $('review').onclick=()=>{chosen.clear();review();scrollTo(0,0)}
}
function answer(q){
 const a=answers[q.id]
 if(mode!=='full'||q.type==='number')return new Intl.NumberFormat(lang).format(Number(a))
 if(q.type==='boolean')return a==='0'?C().yes:C().no
 if(q.type==='scale')return Number(a)+1
 const o=q.options[Number(a)];return L().choices?.[o.value]||o.label
}
function review(){
 shell();main.style.alignItems=''
 const c=C(),list=qs().filter(q=>Object.hasOwn(answers,q.id))
 const prior=q=>mode==="quick"?({sleep_hours:6,energy:3,stress:4}[q.id]??'—'):'—'
 main.innerHTML='<section><div class="tag">'+c.saved+'</div><h1>'+c.control+'</h1><p>'+c.choose+'</p><div class="rail"><button id="edit">'+c.again+'</button></div><div class="note"><b>'+c.assistant+'</b><p>'+c.ask+'</p><small>'+c.later+'</small></div></section><section class="card"><h2>'+c.report+'</h2><div class="compare small"><span>'+c.review+'</span><span>'+c.previous+'</span><span>'+c.today+'</span></div><div id="rows"></div><div class="rail">'+c.tool+' <button id="gpt">ChatGPT</button><button id="claude">Claude</button></div><p class="small">'+c.warning+'</p><button id="report" class="primary">'+c.file+' ↓</button><p class="small" role="status" id="status"></p></section>'
 const sync=()=>{
  $('report').disabled=!chosen.size
  $('status').textContent=chosen.size?chosen.size+' / '+list.length+' · '+agent:c.none
  $('gpt').setAttribute('aria-pressed',String(agent==='ChatGPT'));$('claude').setAttribute('aria-pressed',String(agent==='Claude'))
 }
 list.forEach((q,i)=>{
  const row=document.createElement('div');row.className='compare'
  row.innerHTML='<label><input id="include'+i+'" type="checkbox">'+escapeText(q.text[lang])+'</label><b>'+prior(q)+'</b><b>'+escapeText(answer(q))+'</b>'
  $('rows').append(row);const b=$('include'+i);b.checked=chosen.has(q.id)
  b.onchange=()=>{if(b.checked)chosen.add(q.id);else chosen.delete(q.id);sync()}
 })
 $('gpt').onclick=()=>{agent='ChatGPT';sync()};$('claude').onclick=()=>{agent='Claude';sync()}
 $('edit').onclick=form
 $('report').onclick=()=>{
  download('Wellness-Report.txt',[c.demo+' · '+agent,c.ask,...list.filter(q=>chosen.has(q.id)).map(q=>q.text[lang]+' — '+c.previous+' '+prior(q)+' / '+c.today+' '+answer(q))].join('\n\n'))
  $('status').textContent=c.export
 }
 $('lang').onchange=e=>{lang=e.target.value;review()}
 sync()
}
function render(){form()}
function validate(raw){
 const safe=structuredClone(defaults)
 function text(v,len){if(typeof v!=='string'||!v.trim()||v.length>len)throw Error();return v}
 if(!Object.hasOwn(safe.locales,raw.defaultLocale)||!studio.colours.includes(raw.brand.colour))throw Error()
 safe.brand.name=text(raw.brand.name,48);safe.brand.colour=raw.brand.colour;safe.defaultLocale=raw.defaultLocale
 for(const group of ['questions','bank'])safe[group].forEach((q,i)=>{
  for(const l of Object.keys(safe.locales))q.text[l]=text(raw[group][i].text[l],180)
 })
 const tasks=raw.operation.tasks
 if(!Array.isArray(tasks)||!tasks.every(k=>Object.hasOwn(studio.tasks,k)))throw Error()
 safe.operation.tasks=tasks
 if(JSON.stringify(safe)!==JSON.stringify(raw))throw Error()
 return safe
}
function builder(){
 shell(true)
 const s=studio
 main.innerHTML='<section><div class="tag">Wellness　/　01</div><h1>'+s.title+'</h1><div class="row"><label for="name">'+s.brand+'</label><div class="rail" id="swatches"></div></div><input id="name" maxlength="48" type="text"><div class="row rail"><b>'+s.lang+'</b>'+languages()+'</div><div class="row rail"><b>'+s.field+'</b><select id="which" aria-label="'+s.field+'"></select></div><input id="prompt" maxlength="180" type="text" aria-label="Question"><label>'+s.team+'</label><div class="rail" id="tasks"></div><p class="small">'+s.rule+'</p><button id="save" class="primary">'+s.save+' ↓</button><p class="small" id="status" role="status"></p></section><section><p class="tag">'+s.preview+'</p><div class="card" id="preview"></div></section>'
 function preview(){
  $('preview').style.setProperty('--accent',cfg.brand.colour)
  $('preview').lang=lang;$('preview').dir=L().direction
  $('preview').innerHTML='<div class="mark">'+logo+escapeText(cfg.brand.name)+'</div><h2>'+escapeText(L().title)+'</h2><p class="small">'+escapeText(L().intro)+'</p>'+options(true)+'<span class="small">'+C().sample+'</span>'
  for(const [i,b] of [...$('swatches').children].entries())b.setAttribute('aria-pressed',String(s.colours[i]===cfg.brand.colour))
  for(const b of $('tasks').children)b.setAttribute('aria-pressed',String(cfg.operation.tasks.includes(b.id)))
  try{validate(cfg);$('status').textContent='';$('save').disabled=$('try').disabled=false}
  catch{$('status').textContent=s.empty;$('save').disabled=$('try').disabled=true}
 }
 s.colours.forEach((v,i)=>{
  const b=document.createElement('button');b.className='swatch';b.id='colour'+i;b.style.background=v;b.setAttribute('aria-label',s.colourNames[i])
  b.onclick=()=>{cfg.brand.colour=v;preview()};$('swatches').append(b)
 })
 $('name').value=cfg.brand.name;$('name').oninput=e=>{cfg.brand.name=e.target.value;preview()}
 const all=[...cfg.questions,...cfg.bank]
 all.forEach((q,i)=>$('which').add(new Option((i<3?'Quick ':'Full ')+(i<3?i+1:i-2)+' · '+q.id.replaceAll('_',' '),i)))
 $('which').value=index
 $('which').onchange=e=>{index=+e.target.value;builder()}
 $('lang').onchange=e=>{cfg.defaultLocale=lang=e.target.value;builder()}
 $('prompt').value=all[index].text[lang]
 $('prompt').oninput=e=>{all[index].text[lang]=e.target.value;preview()}
 for(const [id,label] of Object.entries(s.tasks)){
  const b=document.createElement('button');b.textContent=label;b.className='task';b.id=id
  b.onclick=()=>{const jobs=cfg.operation.tasks;cfg.operation.tasks=jobs.includes(id)?jobs.filter(v=>v!==id):jobs.concat(id);preview()}
  $('tasks').append(b)
 }
 $('try').onclick=()=>{mode=index>=3?'full':'quick';form();scrollTo(0,0)}
 $('save').onclick=()=>{download('Practice.json',JSON.stringify(validate(cfg),null,2));$('status').textContent=s.status}
 $('open').onclick=()=>$('upload').click()
 $('upload').onchange=async e=>{
  try{
   const f=e.target.files[0];if(!f||f.size>130000)throw Error()
   cfg=validate(JSON.parse(await f.text()));lang=cfg.defaultLocale;index=0;builder()
  }catch{$('status').textContent=s.error}
 }
 preview()
}
form()
