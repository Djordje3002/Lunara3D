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
  if(floor!==n)finishEntry?.()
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
  if(finishEntry&&index===scene)return
  finishEntry?.()
  const prior=scene
  const enter=prior===0&&index===1&&!motion.matches ? prepareEntry(model) : null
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
  enter?.()
  if(index===0)room=0
}
// Measure before changing scenes. The tower is cropped differently on phones,
// so the selected storey must be located in viewport pixels, not screen %.
let finishEntry
function prepareEntry(fromModel){
  const outside=$('.exterior'), inside=$('.apartment'), plan=$('.plan')
  const tower=$('.tower'), box=tower.getBoundingClientRect()
  const view=outside.getBoundingClientRect()
  const startOpacity=getComputedStyle(outside).opacity
  const width=app.clientWidth, height=app.clientHeight
  const mobile=matchMedia('(max-aspect-ratio:6/5)').matches
  const unit=Math.min(height*(mobile ? 0.052 : .060),width*(mobile ? 0.10 : .068))
  const sourceX=fromModel?width*(mobile ? 0.5 : .687):box.left+box.width*.696
  const sourceY=fromModel
    ?height*(mobile ? 0.705 : .812)-unit*floor
    :box.top+box.height*[.89,.79,.67,.54,.42,.27][floor-3]
  const sourceWidth=fromModel?unit*7.3:box.width*.46
  const mix=getComputedStyle($('.day')).opacity
  for(const el of [inside,outside])el.style.transition='none'
  outside.getAnimations().filter(a=>a.animationName==='intro').forEach(a=>a.cancel())

  return function enter(){
    const duration=2100, animations=[], layers=[]
    const animate=(el,frames,options={})=>{
      const a=el.animate(frames,{duration,fill:'both',...options})
      animations.push(a)
      return a
    }
    const ease='cubic-bezier(.42,0,.16,1)'
    const fade=(el,start,end,reverse=false)=>animate(el,
      [{opacity:reverse?1:0},{opacity:reverse?0:1}],
      {delay:start*duration,duration:(end-start)*duration,easing:'ease-in-out'})
    // Anchor the camera on the centre of the furnished footprint, excluding
    // the strip of river on the left of the cutaway image.
    const destination=plan.getBoundingClientRect()
    const dx=destination.left+.585*destination.width-sourceX
    const dy=destination.top+.46*destination.height-sourceY
    const ratio=sourceWidth/(destination.width*.78)
    const zoom=Math.max(1.05,Math.min(1.8,1/ratio))
    const camera=(el,x,y,scale)=>{
      el.style.transformOrigin=sourceX+'px '+sourceY+'px'
      animate(el,[
        {transform:'translate('+x+'px,'+y+'px) scale('+scale+')'},
        {transform:'translate('+(dx+x*zoom)+'px,'+(dy+y*zoom)+'px) scale('+scale*zoom+')'}
      ],{easing:ease})
    }
    const scale=view.width/width
    const pan=el=>camera(el,view.left+sourceX*(scale-1),view.top+sourceY*(scale-1),scale)
    // Keep the city behind the moving sections. The base and cap use
    // complementary cuts through the exact balcony edge selected by the user.
    if(!fromModel){
      outside.style.filter='none'
      pan(outside)
      animate(outside,[{opacity:startOpacity},{opacity:1,offset:.16},{opacity:1,offset:.4},{opacity:0,offset:.6}])
      fade(inside,.10,.32)
      // Trace the parapet itself, leaving sky and rooftop trees in the
      // outgoing skyline. The penthouse is set back from the other floors.
      const ridge=[[792,268],[792,248],[799,241],[821,234],[1237,126],
        [1286,120],[1350,120],[1386,124],[1414,131],[1434,139],[1501,180],[1539,212],[1548,225],[1548,244]]
      const soffit=[[792,268],[807,260],[1247,152],[1292,147],[1347,148],
        [1387,153],[1423,165],[1478,196],[1548,244]]
      const left=[[781,338],[800,316],[823,309],[823,289],[797,277]]
      const right=[[1545,252],[1545,349]]
      const seam=floor===8?soffit:edges[8-floor]
      function shell(upper){
        const layer=document.createElement('div')
        layer.style.cssText='position:absolute;inset:0;pointer-events:none'
        layer.setAttribute('aria-hidden','true')
        const crop=tower.cloneNode(false)
        const shoulders=upper?floor<8:floor===8
        const outline=upper
          ?[...ridge,...(shoulders?right:[]),...seam.slice().reverse()]
          :[...seam,...(shoulders?right:[]),[1548,941],[781,941]]
        if(shoulders)outline.push(...left)
        const cut=outline.map(([x,y])=>x/16.72+'% '+y/9.41+'%')
        const skin=document.createElement('div')
        skin.style.cssText='position:absolute;inset:0;clip-path:polygon('+cut.join(',')+')'
        for(const src of tower.querySelectorAll('img')){
          if(src.classList.contains('day')&&mix==='0')continue
          const img=src.cloneNode(false)
          img.style.transition='none'
          if(img.classList.contains('day'))img.style.opacity=mix
          skin.append(img)
        }
        crop.append(skin)
        layer.append(crop)
        inside.insertBefore(layer,upper?null:plan)
        layers.push(layer)
        pan(layer)
        fade(layer,upper ? 0.31 : .42,upper ? 0.55 : .67,true)
        animate(skin,[{transform:'translateY(0)'},{transform:upper?'translateY(-92%)':'translateY(30%)'}],
          {delay:duration*(upper ? 0.22 : .24),duration:duration*.52,easing:'cubic-bezier(.47,0,.28,1)'})
      }
      shell(false)
      shell(true)
      fade($('#facade'),0,.13,true)
      fade($('#entry'),0,.10,true)
    }else{
      // Keep the existing canvas in view as the apartment takes its place.
      const stage=$('.modelStage')
      stage.hidden=false
      stage.inert=true
      camera(stage,0,0,1)
      fade(stage,.17,.53,true)
      fade($('.hint'),0,.1,true)
      animate(outside,[{opacity:1,transform:'scale(1.12)',filter:'blur(18px) brightness(.42)'},
        {opacity:0,transform:'scale(1.12)',filter:'blur(18px) brightness(.42)'}],{delay:700,duration:600})
      fade(inside,.16,.54)
    }

    // The cutaway travels on the same curve as the facade. A second mask
    // lets the room outline emerge before the surrounding river comes into focus.
    const photo=plan.querySelector('img')
    const cutaway=photo.cloneNode(false)
    cutaway.alt=''
    cutaway.style.clipPath='polygon(24% 16%,26% 11%,31% 7%,85% 7%,89% 10%,91% 16%,97.5% 52%,97% 62%,94% 70%,89% 77%,83% 79%,36% 79%,27% 76%,22% 69%,19.5% 57%,20% 48%)'
    photo.after(cutaway)
    layers.push(cutaway)
    animate(cutaway,[{opacity:0},{opacity:0,offset:.22},{opacity:1,offset:.37},
      {opacity:1,offset:.78},{opacity:0,offset:.92},{opacity:0}])
    const unlock=fade(photo,.46,.81)
    plan.style.transformOrigin='58.5% 46%'
    // Compose translation and tilt separately so the camera never stops
    // at the handoff between facade and plan.
    const flight=animate(plan,[
      {transform:'translate(-50%,-50%) translate('+(-dx)+'px,'+(-dy)+'px) scale('+ratio+')'},
      {transform:'translate(-50%,-50%) translate(0px,0px) scale(1)'}
    ],{easing:ease})
    for(const img of [photo,cutaway]){
      const lift=fromModel?'0%':'-24%'
      animate(img,[{transform:'translateY('+lift+') rotateX(76deg)'},{transform:'translateY(0%) rotateX(0deg)'}],
        {delay:duration*.23,duration:duration*.75,easing:'cubic-bezier(.38,0,.16,1)'})
    }
    // Keep the old controls out of the tab order during their short exit.
    const outgoing=fromModel?[]:[$('.intro'),$('.actions'),$('.switchModel'),$('.lightMode')]
    for(const el of outgoing){el.hidden=false;el.inert=true}
    if(!fromModel){
      fade($('.intro'),0,.16,true)
      fade($('.actions'),0,.12,true)
    }
    fade($('.details'),.50,.65)
    for(const [i,el] of all('.details > *').entries()){
      el.getAnimations().filter(a=>a.animationName==='rise').forEach(a=>a.cancel())
      animate(el,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],
        {delay:1120+75*i,duration:670,easing:'cubic-bezier(.2,.7,.2,1)'})
    }
    const spots=$('.spots')
    spots.inert=true
    for(const [i,el] of all('.spot').entries()){
      animate(el,[{opacity:0,transform:'translate(-50%,-50%) scale(.65)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],
        {delay:1530+110*i,duration:440,easing:'cubic-bezier(.24,.8,.22,1)'})
    }
    unlock.onfinish=()=>{spots.inert=false}
    // The final frame matches the resting CSS. Navigation can finish the
    // shot early without leaving a transparent overlay or a running timer.
    finishEntry=()=>{
      flight.onfinish=unlock.onfinish=null
      for(const el of outgoing){el.hidden=true;el.inert=false}
      for(const a of animations)a.cancel()
      for(const el of layers)el.remove()
      if(fromModel){
        const stage=$('.modelStage')
        stage.hidden=true
        stage.inert=false
        stage.style.transformOrigin=''
      }
      spots.inert=false
      outside.style.filter=''
      plan.style.transformOrigin=outside.style.transformOrigin=''
      inside.style.transition=outside.style.transition=''
      finishEntry=null
    }
    flight.onfinish=finishEntry
  }
}
motion.addEventListener('change',()=>finishEntry?.())
window.addEventListener('resize',()=>finishEntry?.())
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
