'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const app=$('#app'), floorText=()=>String(floor).padStart(2,'0')
const euro=n=>n.toLocaleString('de-DE')+' €'
const rates=[3700,3800,3900,4000,4200,4600]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let scene=0,floor=8,room=0,model=false,day=false
const icon=name=>'<svg><use href="#'+name+'"/></svg>'
// Upper and lower balcony edges share the same points in both lighting renders.
const edges=[
 [[789,263],[1264,132],[1350,130],[1420,146],[1549,230]],
 [[780,379],[1264,320],[1350,313],[1420,319],[1549,366]],
 [[780,460],[1264,446],[1350,447],[1420,449],[1549,458]],
 [[780,553],[1264,579],[1350,579],[1420,574],[1549,548]],
 [[780,646],[1264,699],[1350,705],[1420,697],[1549,637]],
 [[780,728],[1264,815],[1350,825],[1420,816],[1549,726]],
 [[780,811],[1264,933],[1350,941],[1420,941],[1549,821]]
]
const levels=[],bands=[]
for(let n=3;n<=8;n++){
  const b=document.createElement('button')
  b.textContent='0'+n
  b.setAttribute('aria-label','Sprat '+n)
  b.onclick=()=>selectFloor(n)
  $('.levels').append(b)
  levels.push(b)
  const band=document.createElementNS('http://www.w3.org/2000/svg','path')
  band.setAttribute('d','M'+[...edges[8-n],...edges[9-n].slice().reverse()].join('L')+'Z')
  band.addEventListener('click',()=>n===floor?go(1):selectFloor(n))
  $('#facade').append(band)
  bands.push(band)
}
function updatePrice(){
  const base=rates[floor-3]*142
  $('#priceLabel').textContent='Stan A'+floorText()+' · '+floor+'. sprat'
  $('#amount').textContent=euro(base)
  $('#breakdown').textContent='142 m²  ×  '+euro(rates[floor-3])+' / m²'
  $('#total').textContent=euro(base+($('#garage').checked?25000:0))
}
function selectFloor(n){
  floor=n
  levels.forEach((b,i)=>{
    b.setAttribute('aria-pressed',i+3===n)
    bands[i].classList.toggle('selected',i+3===n)
  })
  $('#tagNumber').textContent=floorText()
  app.style.setProperty('--floorY',[89,79,67,54,42,27][n-3]+'%')
  $('#unitLabel').textContent=floor+'. sprat · '+(floor===8?'Penthaus':'Rezidencija')
  $('#unitTitle').textContent='Stan A'+floorText()
  $('#area').textContent='142 m²'
  $('#deck').textContent='26 m²'
  updatePrice()
  $('#announcement').textContent='Izabran je '+n+'. sprat, stan A'+floorText()+', '+$('#total').textContent
  if(model)building.select(n)
  if(!motion.matches&&scene!==0)$('section:not([hidden]) h2').animate([{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:420})
}
function setModel(active){
  model=active
  app.classList.toggle('model',active)
  $('.modelStage').hidden=!active
  $('.switchModel').innerHTML=icon(active?'photo':'cube')+'<span>'+(active?'Fotografija':'3D model')+'</span>'
  $('.switchModel').setAttribute('aria-label',active?'Prikaži fotografiju':'Prikaži 3D model')
  building.visible(active,floor)
}
const roomNames=['Dnevni boravak','Spavaća soba']
function go(index){
  const prior=scene
  const fromModel=model
  if(model)setModel(false)
  scene=index
  app.dataset.scene=index
  const active=index===3?1:index
  $('nav').style.setProperty('--slide',100*active+'%')
  all('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',active===i))
  for(const [i,s] of ['.intro','.details','.pricing','.tour'].entries())$(s).hidden=i!==index
  $('.switchModel').hidden=$('.lightMode').hidden=index!==0
  $('.roomPick').hidden=index!==3
  $('.actions').hidden=index===2||index===1
  $('.spots').inert=index!==1
  $('#entry').tabIndex=index===0?0:-1
  all('.rooms img').forEach((img,i)=>img.classList.toggle('current',i===room))
  all('.roomPick button').forEach((b,i)=>b.setAttribute('aria-pressed',room===i))
  $('#roomTitle').textContent=roomNames[room]
  $('.rooms').style.transitionDelay=index===3&&prior===1?'.26s':'0s'
  if(prior===0&&index===1&&!motion.matches&&!fromModel)liftRoof()
  if(index===0)room=0
}
// Peel the selected floor's upper shell away while the camera moves inward.
function liftRoof(){
  const cap=new Image()
  cap.src=day?'day.jpg':'tower.jpg'
  cap.alt=''
  const outline=edges[8-floor].map(([x,y])=>x/16.72+'% '+y/9.41+'%')
  cap.style.clipPath='polygon(47% 0,93% 0,'+outline.reverse().join(',')+')'
  $('.tower').append(cap)
  const move=cap.animate([{transform:'translateY(0)'},{transform:'translateY(-46%)',opacity:0}],{duration:940,easing:'cubic-bezier(.36,.01,.2,1)',fill:'forwards'})
  move.onfinish=()=>cap.remove()
}
all('nav button').forEach((b,i)=>b.onclick=()=>go(i))
$('.logo').onclick=()=>go(0)
$('.enter').onclick=$('#entry').onclick=$('.return').onclick=()=>go(1)
$('.switchModel').onclick=()=>setModel(!model)
$('.viewPrice').onclick=()=>go(2)
$('#garage').onchange=updatePrice
all('.lightMode button').forEach((b,i)=>b.onclick=()=>{
  day=i===0
  app.classList.toggle('sunlit',day)
  all('.lightMode button').forEach(x=>x.setAttribute('aria-pressed',x===b))
  building.daylight(day)
})
roomNames.forEach((name,i)=>{
  const spot=document.createElement('button')
  spot.className='spot'
  spot.style.left=i?'82%':'51%'
  spot.style.top=i?'41%':'52%'
  spot.setAttribute('aria-label',name)
  spot.innerHTML=icon('plus')+'<span>'+name+'</span>'
  spot.onclick=all('.roomPick button')[i].onclick=()=>{
    app.style.setProperty('--origin',i?'85% 40%':'55% 55%')
    room=i
    go(3)
  }
  $('.spots').append(spot)
})
const dialog=$('dialog'),form=$('form')
const pad=n=>String(n).padStart(2,'0')
function localDate(date){return date.getFullYear()+'-'+pad(date.getMonth()+1)+'-'+pad(date.getDate())}
for(const b of all('.visit'))b.onclick=()=>{
  const tomorrow=new Date()
  tomorrow.setDate(tomorrow.getDate()+1)
  form.elements.when.min=localDate(tomorrow)
  if(form.elements.when.value<form.elements.when.min)form.elements.when.value=form.elements.when.min
  $('#chosen').textContent='Stan A'+floorText()+' · '+floor+'. sprat · 142 m²'
  form.hidden=false
  $('#receipt').hidden=true
  dialog.showModal()
}
$('.close').onclick=$('#receipt button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
form.onsubmit=e=>{
  e.preventDefault()
  const d=new FormData(form),date=d.get('when').replaceAll('-',''),time=d.get('hour').slice(0,2)
  const now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
  const calendar=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lunara//Demo//SR','BEGIN:VEVENT','UID:'+Date.now()+'@lunara.example','DTSTAMP:'+now,'DTSTART;TZID=Europe/Belgrade:'+date+'T'+time+'0000','DTEND;TZID=Europe/Belgrade:'+date+'T'+pad(+time+1)+'0000','SUMMARY:Lunara Kej - obilazak A'+floorText()+' (demo)','LOCATION:Savski kej - Beograd','DESCRIPTION:Ilustrativan termin bez potvrde prodajnog tima.','END:VEVENT','END:VCALENDAR',''].join('\r\n')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([calendar],{type:'text/calendar;charset=utf-8'}))
  a.download='Lunara-A'+floorText()+'.ics';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  $('#receipt p').textContent=d.get('person').trim()+', otvorite preuzetu datoteku da dodate demo obilazak u kalendar. Termin nije poslat prodajnom timu.'
  form.hidden=true;$('#receipt').hidden=false
}
window.addEventListener('keydown',e=>{
  if(dialog.open)return
  if(e.key==='Escape')go(scene===3?1:0)
  if(['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault()
    selectFloor(Math.max(3,Math.min(8,floor+(e.key==='ArrowUp'?1:-1))))
  }
})
selectFloor(8)
go(0)
