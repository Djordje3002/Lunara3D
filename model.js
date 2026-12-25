// Orthographic renderer for an eight-storey rounded building. A floor is a
// stack of closed convex rings. Draw from the bottom up, culling back faces.
const building=(()=>{
  const canvas=document.querySelector('#model'),c=canvas.getContext('2d')
  let running=false,bright=false,yaw=.55,slope=.32,drag=null,speed=0,raf=0,last=0,level=8
  let w,h,cx,cy,unit,cos,sin,pitch,depth
  const lowMotion=matchMedia('(prefers-reduced-motion:reduce)')
  const weights=Array(8).fill(0)
  function ring(a,b,r){
    const points=[]
    for(let j=0;j<4;j++){
      const u=(j===0||j===3?1:-1)*(a-r),v=(j<2?1:-1)*(b-r)
      for(let i=0;i<=8;i++){
        const t=(j+i/8)*Math.PI/2
        points.push([u+Math.cos(t)*r,v+Math.sin(t)*r])
      }
      const len=j%2?b:a
      for(let i=1;i<=12;i++){
        const p=(len-r)*(1-2*i/13)
        points.push([[p,b],[-a,p],[-p,-b],[a,-p]][j])
      }
    }
    return points
  }
  const slab=ring(3.65,2.35,.87),glass=ring(3.10,1.84,.64),rail=ring(3.57,2.27,.83)
  const lawn=ring(3.38,2.12,.78),entry=ring(1.42,.85,.32)
  function project([x,z],y){
    return [cx+unit*(x*cos-z*sin),cy+unit*((x*sin+z*cos)*pitch-y*depth)]
  }
  function poly(pts,fill,stroke,sw=1){
    c.beginPath();for(const pt of pts)c.lineTo(...pt);c.closePath()
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke()}
  }
  function sides(shape,y,t,material,f,top){
    const lower=shape.map(p=>project(p,y)),upper=shape.map(p=>project(p,y+t))
    for(let i=0;i<shape.length;i++){
      const j=(i+1)%shape.length,a=lower[i],b=lower[j]
      if(a[0]<b[0])continue
      const light=Math.round(Math.min(1,(a[0]-b[0])/unit/.31)*27)
      let color,stroke
      if(material==='slab'){
        color='hsl(32,20%,'+(48+light)+'%)'
      }else if(material==='windows'){
        const lit=(i*3+f*7)%13<8
        color=bright?'hsl(206,27%,'+(20+light)+'%)':lit?'hsl(34,76%,'+(42+light)+'%)':'hsl(214,27%,'+(10+light*.5)+'%)'
        stroke='#0b1928'
      }else{color='#8bb6d436';stroke='#142838a6'}
      poly([a,b,upper[j],upper[i]],color,stroke,.75)
      if(material==='windows'&&i%4===0)poly([a,upper[i]],null,'#46372a',unit*.035)
    }
    if(top)poly(upper,top,'#fff3',.8)
  }
  function plants(y,k){
    for(let i=0;i<lawn.length;i+=2){
      const [u,v]=lawn[i]
      if((u*sin+v*cos<0&&k<8)||Math.sin(i*41+k*5)<-.2)continue
      const [x,z]=project([u,v],y)
      for(let j=0;j<6;j++){
        const t=j*18+i
        c.fillStyle='hsl('+(99+j*7)+',32%,'+(17+j*3)+'%)'
        c.beginPath();c.arc(x+unit*.13*Math.sin(t),z+unit*(.08*Math.cos(t)-.025*j),unit*(.072+.02*Math.cos(j)),0,Math.PI*2);c.fill()
      }
    }
  }
  function draw(ts){
    raf=0
    if(!running)return
    const dt=Math.min(48,ts-last);last=ts
    const mobile=matchMedia('(max-aspect-ratio:6/5)').matches
    w=canvas.clientWidth;h=canvas.clientHeight
    const dpr=Math.min(2,devicePixelRatio)
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    }
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
    if(!drag){yaw+=speed*dt;speed*=Math.exp(-dt*.0048)}
    cos=Math.cos(yaw);sin=Math.sin(yaw);pitch=Math.sin(slope);depth=Math.cos(slope)
    unit=Math.min(h*(mobile?.052:.060),w*(mobile?.10:.068))
    cx=w*(mobile?.50:.687);cy=h*(mobile?.705:.812)
    let y=0,moving=false
    for(let f=1;f<=8;f++){
      const target=f===level?1:0
      const t=weights[f-1]=lowMotion.matches?target:weights[f-1]+(target-weights[f-1])*(1-Math.exp(-dt/180))
      if(Math.abs(t-target)>.002)moving=true
      y+=.54*t
      if(t>.01){
        c.save();c.globalAlpha=t;c.shadowColor='#ffbe65';c.shadowBlur=20
        poly(slab.map(p=>project(p,y)), '#ffdf98','#ffe7ab',2.5)
        c.restore()
      }
      sides(slab,y,.14,'slab',f,t>.45?'#f5c784':'#867868')
      sides(glass,y+.14,.88,'windows',f,'#423629')
      sides(rail,y+.14,.33,'rail',f)
      poly(rail.map(p=>project(p,y+.47)),null,'#ffffff55',.6)
      plants(y+.29,f)
      if(t>.01){
        c.save();c.globalAlpha=t
        poly(slab.map(p=>project(p,y+.14)),null,'#ffde91',2)
        const xx=cx+unit*4.4,yy=project([0,0],y+.5)[1]
        c.fillStyle='#ffdfad';c.font='500 15px Helvetica, Arial';c.textAlign='center'
        c.fillText('0'+f,xx,yy);c.restore()
      }
      y+=1.02+t*.6
    }
    sides(slab,y,.14,'slab',9,'#ad9984')
    sides(entry,y+.14,.46,'windows',9,'#594d42')
    plants(y+.3,9)
    if(moving||Math.abs(speed)>.00001)request()
  }
  function request(){if(running&&!raf)raf=requestAnimationFrame(draw)}
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,time:e.timeStamp};speed=0
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const delta=(e.clientX-drag.x)*.009
    yaw+=delta;slope=Math.max(.09,Math.min(.78,slope+(e.clientY-drag.y)*.003))
    speed=Math.max(-.006,Math.min(.006,delta/Math.max(10,e.timeStamp-drag.time)))
    drag={x:e.clientX,y:e.clientY,time:e.timeStamp};request()
  }
  canvas.onlostpointercapture=()=>{drag=null;if(lowMotion.matches)speed=0;request()}
  canvas.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=(e.key==='ArrowLeft'?-.2:.2);request()}
  }
  window.addEventListener('resize',request)
  return {
    select(n){level=n;request()},
    visible(on,n){running=on;level=n;speed=on&&!lowMotion.matches?.003:0;last=performance.now();request()},
    daylight(on){bright=on;request()}
  }
})()
