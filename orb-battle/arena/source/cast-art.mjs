import {chargeTicks} from './kinetics.mjs'
// V16 regular moves. All live points and segments come from the collision pose.
// Decorative motion uses only the simulation tick, never the combat random stream.
const {PI,abs,sin,cos,atan2,hypot,max,min,floor}=Math
const ink='#151322',ash='#545369',silver='#a6bad1',white='#ffffff',red='#f14248',orange='#ff8241',gold='#ffc52e',lemon='#fff58b',green='#2eb868',lime='#8ee941',mint='#52edc9',ice='#59dfff',blue='#3286ec',iris='#5949be',pink='#ff61b4',violet='#b256ec'
const pieces=new Set('Zip Flare Hiss Toad Pip Buzz Chime Lucky Wisp Stack Doze Prism Bang Arc Poles Crash Cinder Nova Drift Skitter Vortex Tilt Fold Dune'.split(' '))
const special={mini:'Pack',moon:'Halo',skull:'Crypt',bone:'Crypt',spike:'Thorn',triangle:'Nimbus',drop:'Mist',fire:'Ember'}
const sat=q=>max(0,min(1,q))
const lerp=(a,b,f)=>a+(b-a)*f
export function castArt(c,z,n){
 const cast=z.type==='piece',name=cast?z.design:z.p?.name
 if(cast?!pieces.has(name):!name||special[z.type]!==name)return false
 const u=cast?sat((n-z.start)/(z.end-z.start)):0,t=n/120,T=2*PI
 const pair=fn=>{fn(-1);fn(1)}
 const local=(x,y,a,fn)=>{c.save();c.translate(x,y);if(a)c.rotate(a);fn();c.restore()}
 const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const dot=(color,x,y,r,h=r)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,T);c.fill()}
 const line=(color,w,...v)=>{
  c.beginPath();c.strokeStyle=color;c.lineWidth=w
  for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.stroke()
 }
 const face=(color,...v)=>{
  c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath();c.strokeStyle=ink;c.lineWidth=8;c.stroke();c.fillStyle=color;c.fill()
 }
 const orb=(color,x,y,r,h=r)=>{dot(ink,x,y,r+4,h+4);dot(color,x,y,r,h)}
 const glint=(x,y,s,color=white)=>{
  rect(color,x-2.5,y-s,5,2*s);rect(color,x-s,y-2.5,s*2,5)
 }
 const star=(x,y,d,col,a=0)=>{
  const v=[]
  for(let i=0;i<8;i++){
   const h=a+i*PI/4,r=i%2?d*.39:d
   v.push(x+r*cos(h),y+r*sin(h))
  }
  face(col,...v);glint(x,y,d*.45)
 }
 const arc=(color,w,x,y,r,a,b)=>{
  c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 if(!cast){
  const {x,y,r,type:k}=z
  if(k==='triangle'){
   // Use the existing lightning forks over brief ground discharges.
   const phase=((n-z.start)%54+54)%54
   if(n<z.start)local(x,y,z.a,()=>{
    // Telegraph the three strike corners with retracting sparks.
    const q=sat((z.start-n)/26)
    for(let i=0;i<3;i++){
     line(iris,7,r+32*q,-14,r+15*q,0,r+32*q,14)
     c.rotate(T/3)
    }
   })
   if(n>=z.start&&phase<16)local(x,y,z.a,()=>{
    c.globalAlpha*=1-phase/16
    for(let i=0;i<3;i++){
     c.rotate(T/3)
     const f=r*(.18+phase/21)
     line(gold,8,f,-20,f-10,0,f,20)
     line(white,6,f-26,-10,f-30,10)
    }
   })
   return false
  }
  local(x,y,0,()=>{
   c.lineJoin='round';c.lineCap='round'
   if(k==='skull'){
    const jaw=13*sat(1-(n-(z.fired??-999))/19)
    c.translate(0,sin(t*6+x)*4)
    const lift=7+5*sin(t*11+y)
    face(lime,-15,-22,-9,-32,-13,-43,1,-34,10,-40-lift,19,-28,14,-20)
    face(iris,-27,12,-35,-6,-18,-33,0,-41,22,-29,34,-6,28,15,0,28)
    orb(silver,0,-3,24,20);dot(white,0,-8,23,16)
    rect(ink,-16,9,32,16+jaw);rect(white,-12,17+jaw,24,6)
    pair(s=>{dot(ink,11*s,-3,8);rect(lime,11*s-3,-6,6,6);rect(white,7*s-3,10,6,5)})
    return
   }
   if(k==='spike'){
    const span=.91*r
    c.rotate(z.a)
    const reach=min(span*.55,44)
    face(green,0,-15,span*.57,-10,span,0,span*.5,10,0,15)
    if(span>52)pair(s=>{
     face(lime,reach,0,reach*.38,21*s,reach*.52,9*s,0,11*s)
    })
    line(lime,7,3,-7,span*.6,-4,span-5,0)
    const after=n-(z.flex??-999)
    if(after<18)pair(s=>line(gold,6,span,s*(6+after),span-14,s*(18+after)))
    return
   }
   if(k==='moon'){
    // Light stays on the side facing the central planet.
    c.rotate(atan2(z.p.y-y,z.p.x-x))
    orb(iris,0,0,18)
    dot(gold,5,0,13,17);dot(lemon,9,0,10,15)
    dot(orange,2,7,4);dot(white,12,-5,4)
    return
   }
   c.rotate(atan2(z.vy,z.vx))
   if(k==='mini'){
    // Miniature copies split off with a brief pair of blue motion ticks.
    const age=n-z.born
    if(age<24)pair(s=>line(ice,5,-r,s*8,-r-28+age,s*14))
    if(age<36){
     const a=sat(age/36)
     c.scale(1+.26*sin(PI*a),1-.22*sin(PI*a))
    }
    orb(blue,0,0,r);dot(ice,r*.18,-r*.12,r*.66)
    dot(white,r*.46,-r*.19,4);dot(white,-r*.3,-r*.52,3)
   }else if(k==='bone'){
    c.rotate(t*9);line(ink,15,-r,0,r,0);line(white,8,-r,0,r,0)
    pair(s=>pair(j=>orb(white,s*r,j*5,5)))
    line(white,8,-r,0,r,0)
   }else if(k==='drop'){
    const wake=2.15+.29*sin(n*.22+x*.03)
    if(r>20)dot(ice,-r*(wake+.62),0,5)
    face(blue,-wake*r,0,-r,-r*.66,0,-r,r*.9,-r*.5,r*.9,r*.5,0,r,-r,r*.66)
    dot(ice,0,0,r*.68);dot(white,0,-r*.4,4)
   }else if(k==='fire'){
    const burn=z.tag==='burn',tail=r*(1.6+.42*sin(n*.37+x*.04))
    const whip=.31*r*sin(t*32+y*.025)
    face(burn?red:orange,-1.35*tail,whip,-r,-r*.5,-tail,-r*.87,0,-r,r*.8,-r*.6,r,0,r*.72,r*.74,0,r,-tail,r*.79,-r,r*.44)
    line(burn?orange:gold,r*.44,-tail*.8,whip,0,0)
    dot(burn?gold:lemon,0,0,r*.68);dot(white,r*.25,-r*.12,r*.35)
    if(r>30)pair(s=>rect(gold,-tail-10,s*(r*.35+sin(t*16)*5),9,7))
   }
  })
  return true
 }
 const parts=z.parts
 if(!parts?.length)return false
 c.save();c.lineJoin='round';c.lineCap='round'
 // A target already inside the bud can break it on frame one. Show
 // the six-point ice bud charging and shattering even on that early contact.
 if(name==='Drift'&&n<=z.start+14&&(n<=z.start||z.struck===z.start)){
  const charge=sat((n-z.born)/max(1,z.start-z.born))
  const age=sat((n-z.start)/14)
  const distance=16+37*charge+44*age
  local(z.center.x,z.center.y,z.heading+age*.31,()=>{
   for(let j=0;j<6;j++){
    c.rotate(PI/3)
    const stem=distance*age*.9
    line(blue,11,stem,0,distance,0)
    line(white,5,stem,0,distance,0)
    pair(s=>line(ice,7,max(stem,distance-17),0,distance,s*11))
   }
   if(age<.54)star(0,0,15+12*age,ice)
  })
  c.restore()
  return true
 }
 if(z.reworked&&name==='Chime'){
  for(let i=1;i<parts.length;i+=2){
   const bell=parts[i],pivot=parts[i-1].b,{b,phase,tilt}=bell
   line(ink,6,pivot.x,0,b.x,b.y)
   rect(ink,pivot.x-12,0,24,10);rect(gold,pivot.x-7,0,14,5)
   local(b.x,b.y,tilt,()=>{
    const k=sin(phase),lit=abs(k)>.92
    orb(orange,0,-35,9)
    line(ink,8,0,2,15*k,33)
    orb(red,15*k,34,9)
    face(gold,-40,25,-27,6,-23,-20,-11,-30,11,-30,23,-20,27,6,40,25)
    face(orange,-36,17,36,17,40,27,-40,27)
    line(lit?white:lemon,6,-32,21,32,21)
    line(lemon,8,-16,-14,-20,7)
    rect(white,-16,-19,6,9)
    if(lit)pair(s=>line(gold,6,s*42,-12,s*50,0,s*48,12))
   })
  }
  c.restore();return true
 }
 if(z.method==='sling'){
  const age=n-z.start,flight=age-chargeTicks
  const a=z.lock??z.a,b=parts[0].b,charge=sat(age/chargeTicks)
  if(flight<26)local(z.anchor.x,z.anchor.y,a,()=>{
   c.globalAlpha*=1-sat((flight-8)/18)
   c.translate(-16*sin(PI*sat(flight/16)),0)
   arc(ink,39,-4,0,39,PI/2,1.5*PI)
   arc(ash,26,-4,0,39,PI/2,1.5*PI)
   arc(silver,6,-4,0,44,PI*.66,PI*1.3)
   pair(j=>{
    const color=j<0?red:blue
    rect(ink,-6,j*39-20,79,40);rect(color,-4,j*39-14,71,28)
    rect(white,48,j*39-14,16,28);rect(white,10,j*39-3,22,6)
    if(j<0)rect(white,18,j*39-11,6,22)
    if(flight<0){
     const d=155+(1-(charge*2%1))*105
     line(color,7,d,41*j,d-18,28*j,d+5,19*j)
     line(ice,5,72,37*j,91,31*j,88,23*j,104,14*j)
    }
   })
  })
  local(b.x,b.y,a,()=>{
   if(flight>0){
    const len=min(flight*13,155)
    line(silver,22,-len,0,-24,0)
    line(red,6,-len*.76,-20,-24,-20)
    line(blue,6,-len*.85,20,-24,20)
   }
   const r=flight<0?14+22*charge:36
   orb(ash,0,0,r);dot(silver,0,0,r*.81);dot(white,-r*.27,-r*.34,r*.34)
   arc(ink,5,0,0,r*.72,.23,1.67)
  })
  c.restore();return true
 }
 if(name==='Hiss'){
  for(let i=parts.length-1;i>=0;i--){
   const {b,w,broken}=parts[i]
   if(broken)continue
   const next=parts[i+1]?.b
   // A narrow belly joins near neighbours. Leave broken scales open.
   if(next&&!parts[i+1].broken){
    const gap=hypot(b.x-next.x,b.y-next.y)
    c.save()
    // Treat long sections between solid scales as a narrow motion trail.
    if(gap>90)c.globalAlpha*=.42
    line(ink,29,b.x,b.y,next.x,next.y)
    line(green,20,b.x,b.y,next.x,next.y)
    c.restore()
   }
   if(i){
    orb(i%2?green:lime,b.x,b.y,w-3)
    const prev=parts[i-1].b
    local(b.x,b.y,atan2(prev.y-b.y,prev.x-b.x),()=>{
     line(i%2?lime:green,7,-8,-12,4,0,-8,12)
    })
   }else local(b.x,b.y,next?atan2(b.y-next.y,b.x-next.x):z.a,()=>{
    const f=sin(t*32)*6
    line(red,6,24,0,61,f);pair(s=>line(red,5,60,f,72,f+s*8))
    face(green,-38,-21,-16,-40,24,-31,43,-16,43,16,24,31,-16,40,-38,21)
    pair(s=>{orb(lemon,12,s*20,10);rect(ink,9,s*20-7,6,14);dot(ink,34,9*s,3)})
    line(lime,8,-25,-15,-13,0,-25,15)
    pair(s=>face(white,35,s*8,48,s*12,37,s*18))
   })
  }
  c.restore();return true
 }
 if(z.fan){
  const {x,y}=z.pivot
  line(ash,18,z.o.x,z.o.y,x,y);line(white,9,z.o.x,z.o.y,x,y)
  for(const q of parts.slice(1)){
   if(q.w<.5)continue
   const {x:ex,y:ey}=q.c
   const stripe=(color,w)=>line(color,w,x,y,ex,ey)
   stripe(ink,q.w*2+4);stripe(q.color,q.w*2)
   c.save();c.globalAlpha*=.58;stripe(white,q.w*.43);c.restore()
   const f=((n-z.start)%79)/79
   if(f>.08)glint(lerp(x,ex,f),lerp(y,ey,f),10)
   if(q.w>16)glint(ex,ey,13,q.color)
  }
  local(x,y,z.axis-z.sign*.50*cos(PI*u),()=>{
   face(ice,-34,-42,-34,42,44,0)
   face(blue,-28,33,1,0,32,0)
   line(white,7,-23,-26,-23,14);line(white,6,-19,-25,12,-8)
   if(n<z.start+16||n-z.struck<14)glint(1,0,17)
  })
  c.restore();return true
 }
 if(name==='Arc'){
  // Continuous bands avoid visible seams where adjacent segments join.
  for(const q of parts)if(!q.broken)line(q.color,q.w*2,q.b.x,q.b.y,q.c.x,q.c.y)
  for(let i=0;i<parts.length;i+=114){
   const end=parts[i+56]
   if(end&&!end.broken){
    const angle=atan2(end.c.y-end.b.y,end.c.x-end.b.x)
    star(end.c.x,end.c.y,20+5*sin(t*25),lemon,angle)
    const gl=parts[i+38+floor(18*((t*2)%1))]
    if(gl&&!gl.broken)glint(gl.b.x,gl.b.y,10)
   }
  }
  c.restore();return true
 }
 for(const [i,q] of parts.entries()){
  if(q.broken)continue
  const {b,c:e,w:r,color:h,skin:k}=q,d=hypot(e.x-b.x,e.y-b.y),a=atan2(e.y-b.y,e.x-b.x)
  const shaft=(col,w)=>line(col,w,b.x,b.y,e.x,e.y)
  if(k==='flux'){
   shaft(h,7)
   const f=(t*2)%1
   if(i%8===floor(8*(z.sign<0?f:.999-f)))dot(white,b.x,b.y,6)
   continue
  }
  if(k==='light'){
   if(i===0)shaft(silver,20)
   shaft(h,14)
   const f=(t*2+i*.17)%1
   glint(lerp(b.x,e.x,f),lerp(b.y,e.y,f),9)
   continue
  }
  if(k==='sand'){
   shaft(i%2?gold:orange,r)
   if(i%4===2)rect(gold,e.x+8*sin(i+t*11),e.y-9,7,7)
   continue
  }
  if(k==='key'){shaft(ink,15);shaft((i/2)%2?ice:pink,7);continue}
  if(k==='cord'){shaft(ash,7);continue}
  if(k==='rod'){
   if(name==='Toad'&&d<36)continue
   if(name==='Buzz'){
    shaft(ink,16);shaft(orange,10)
    if(i===floor(6*((t*2)%1)))shaft(lemon,10)
    orb(gold,b.x,b.y,8);continue
   }
   shaft(ink,r*2+4);shaft(h,r*2-3);continue
  }
  if(k==='pivot'&&name==='Toad'&&hypot(parts[0].b.x-b.x,parts[0].b.y-b.y)<36)continue
  if(k==='sunbeam'){
   if(!q.live){
    if(u<.31){
     shaft(ice,5)
     local(b.x,b.y,a,()=>{
      const v=sat(u/.31)
      pair(s=>line(blue,7,38+64*v,s*(58-33*v),64+64*v,s*(58-33*v),76+64*v,s*(47-33*v)))
      orb(ice,0,0,8+u*50);dot(white,0,0,6+u*26)
     })
    }
   }else{
    shaft(blue,r*2);shaft(ice,r*1.6);shaft(white,max(4,r*.8))
    local(b.x,b.y,a,()=>{
     const h=55+r*.8
     face(blue,h-r*.44,0,h,-r*1.34,h+r*.44,0,h,r*1.34)
     rect(white,h-r*.35,-.46*r,.7*r,.92*r)
     for(let j=0;j<5;j++){
      const x=d*((j/5+u*4)%1)
      line(ice,6,x-43,(j%2?1:-1)*(r+7),x,(j%2?1:-1)*(r+7))
     }
    })
   }
   continue
  }
  local(b.x,b.y,a,()=>{
   const f=sin(t*17+i)
   switch(k){
    case 'jawTrap':{
     const close=sat((n-(z.snapped??n))/17)
     const gap=r*(.79-.68*close)
     pair(s=>{
      c.save();c.scale(1,s)
      line(ink,18,-r*.84,0,-r*.53,gap,r*.53,gap,r*.84,0)
      line(gold,9,-r*.84,0,-r*.53,gap,r*.53,gap,r*.84,0)
      for(let j=-1;j<=1;j++)face(white,j*r*.34-r*.13,gap,j*r*.34,gap-r*.31,j*r*.34+r*.13,gap)
      c.restore();orb(ash,s*r*.84,0,11);rect(silver,s*r*.84-4,-4,8,8)
      if(close>.55&&close<1){
       const travel=(close-.55)*64
       line(orange,7,s*(r+travel),-8,s*(r+14+travel),-21)
      }
     })
     if(!close)orb(red,0,0,12+2*f)
     break
    }
    case 'frog':
     const hop=abs(sin(PI*z.level*sat(u*1.32)))
     pair(s=>face(green,22*s,13,44*s,10,38*s,20,44*s,27+hop*11,22*s,25))
     orb(lime,0,5,40,28);dot(lemon,0,18,21,9)
     pair(s=>{orb(white,22*s,-18,14);dot(ink,22*s,-17,7)})
     line(ink,5,-15,7,0,10,15,7);break
    case 'pivot':orb(h,0,0,r-3);dot(white,-4,-3,4);break
    case 'apple':
     const bounce=sat(u*1.36-.32*i/z.level)
     const squash=.23*sat(1-abs(bounce-.55)/.085)
     c.scale(1+squash,1-squash)
     c.rotate(.28*sin(u*T+i))
     line(ink,7,0,-16,-4,-42)
     face(green,-1,-29,13,-45,31,-43,17,-29)
     pair(s=>orb(red,13*s,0,23,31))
     dot(red,0,3,20,25);dot(white,-18,-12,6);break
    case 'wasp':
     const wasp=i-6,v=sat((u-.13-wasp*.22/z.level)*1.8)
     c.rotate(z.sign*u*7+wasp*T/z.level+z.sign*PI*(.18+.64*v))
     face(ink,-18,-4,-29,0,-18,4)
     pair(s=>orb(ice,-2,s*(13+8*abs(sin(t*39+i))),12,7))
     orb(gold,0,0,22,13);rect(ink,-10,-12,6,24);rect(ink,0,-13,5,26);dot(ink,14,-3,4);break
    case 'bell':{
     const ang=atan2(b.x-parts[i-1].b.x,b.y)
     c.rotate(-ang);orb(gold,0,-32,8)
     orb(orange,15*sin(u*7+(i-1)/2-.48),31,9)
     face(gold,-36,24,-26,6,-21,-18,-9,-30,9,-30,21,-18,26,6,36,24)
     line(lemon,8,-15,-13,-20,10);rect(orange,-31,16,62,7)
     rect(lemon,-29,15,58,5);rect(white,-16,-14,6,9)
     if(abs(ang)<.13)pair(s=>line(gold,6,43*s,-12,52*s,0,47*s,13))
     break
    }
    case 'coin2':orb(gold,0,0,8+14*abs(f),22);line(lemon,6,0,-12,0,12);break
    case 'seven':
     c.rotate(.18*f)
     face(gold,-29,-29,-22,-38,22,-38,29,-29,29,29,22,38,-22,38,-29,29)
     rect(white,-22,-30,44,60)
     if(!q.live)c.globalAlpha*=.45
     line(red,13,-12,-19,13,-19,-4,21);break
    case 'wing':{
     const spread=abs(sin(t*22+i))
     pair(s=>{
      face(pink,0,0,s*(18+12*spread),-24,s*(20+9*spread),-5,s*13,3,s*18,19,s*8,18)
      dot(white,s*(14+5*spread),-9,5)
     });line(ink,7,0,-12,0,12);break
    }
    case 'spark':pair(s=>dot(mint,s*15,-6+f*10,11,6));orb(lemon,0,0,11);glint(0,0,15);break
    case 'pixieStar':star(0,0,r,pink,u*PI+i);break
    case 'littleStar':
     if(!q.live)c.globalAlpha*=.64
     star(0,0,r,violet,t*2+i)
     if(q.live){
      const pulse=((n-z.start)%132)/38
      const a=atan2(b.y-z.center.y,b.x-z.center.x)
      const v=49+26*pulse
      if(pulse<.78)line(pink,7,v*cos(a),v*sin(a),(v+14)*cos(a),(v+14)*sin(a))
     }
     break
    case 'domino':
     face(white,0,-24,d,-24,d,24,0,24)
     rect(silver,0,15,d,8)
     rect(ink,d/2-3,-20,6,40)
     if(q.live&&abs(sin(a))>.35)rect(gold,d-9,-23,9,46)
     for(let j=0;j<2;j++){
      const off=(.25+j*.5)*d
      if((i+j)%2)dot(ink,off,0,7)
      else pair(s=>dot(ink,off+12*s,10*s,6))
     }
     if(abs(sin(a))<.22)line(gold,7,d+8,-8,d+28,-21)
     break
    case 'sheep':
     if(z.sign<0)c.scale(-1,1)
     pair(s=>line(ink,9,20*s,10,24*s+10*f,34))
     for(let j=0;j<6;j++)orb(white,24*cos(j*T/6),15*sin(j*T/6),18)
     dot(white,0,0,34,21)
     orb(ash,28,-6,17);dot(white,35,-9,5)
     face(ash,30,-20,43,-24,40,-15)
     dot(white,18,-23,10);break
    case 'bubble':
     arc(iris,7,0,0,r-3,0,T);arc(white,7,0,0,r-8,3.5,4.6);break
    case 'note':
     c.rotate(-.3);orb((i-1)%4?ice:pink,0,0,28,19);line(white,6,-16,-3,-6,-10)
     c.rotate(.3);face(violet,0,-73,24,-66+f*5,30,-49+f*7,17,-56,0,-56);break
    case 'pole':
     orb(h,0,0,37);line(white,9,-17,0,17,0)
     arc(white,6,0,0,28,-2.7,-1.72)
     if(i%2===0)line(white,9,0,-17,0,17)
     break
    case 'ram':
     if(!q.live)c.globalAlpha*=.48
     face(ash,0,-25,d,-25,d,25,0,25)
     face(orange,-18,-37,13,-37,13,37,-18,37)
     for(let j=22;j<d-8;j+=23)line(gold,9,j+12,-14,j,0,j+12,14)
     line(white,7,-11,-27,-11,22)
     if(z.forceScale>1){
      const heat=1-1/z.forceScale
      rect(red,-16,-33,6,66)
      rect(lemon,-16,33-66*heat,6,66*heat)
     }
     pair(s=>rect(ash,0,s*25-4,8,8))
     if(abs(u-.5)<.09){
      const travel=(u-.41)*135
      line(gold,9,-16,39+travel,-34,58+travel)
     }
     break
    case 'bolt2':
     c.rotate(t*16+i);orb(gold,0,0,15);rect(ink,-11,-3,22,6);break
    case 'comet':
     face(red,-13,-4+f*9,d*.43,-18,d*.34,-25,d+6,-29,d,24,d*.55,18,d*.37,23,d*.45,12)
     line(gold,8,d*.39,-7,d,-14)
     line(orange,13,13,0,d,8)
     rect(gold,d*.31,-16+7*f,8,8);break
    case 'lava':
     c.rotate(t*5+i)
     face(ash,-30,-8,-17,-27,7,-30,29,-11,26,14,9,28,-19,21)
     dot(ink,-3,1,22)
     line(red,8,-27,-5,-6,-9,4,8,23,12)
     line(orange,5,-4,-7,7,-17);break
    case 'crystal':
     // Inside the local frame use the visible span instead of double-transforming
     // the world-space segment. The shrinking branches follow the fracture.
     if(d<4)break
     line(blue,17,0,0,d,0)
     line(white,7,0,0,d,0)
     if(d>12)pair(s=>{
      const edge=min(29,d*.27)
      line(blue,13,d*.55,0,d*.55+edge,edge*s)
      line(ice,8,d*.55,0,d*.55+edge,edge*s)
     })
     break
    case 'flake':
     c.rotate(t*3+i)
     face(ice,-28,0,0,-15,29,0,0,16)
     line(blue,8,-15,5,0,10,17,3)
     line(white,7,-20,0,16,0);break
    case 'bone':
     line(ink,20,0,0,d,0)
     line(ash,11,0,0,d,0)
     line(silver,5,0,-4,d*.66,-4)
     break
    case 'claw':
     const side=(floor(i/3)%2?1:-1)
     c.scale(1,side)
     face(mint,0,-10,d*.76,-13,d,0,d*.68,-1,d*.6,12,d*.47,4,0,11)
     line(white,5,d*.5,-4,d-5,-1);break
    case 'twister':
     orb(ink,0,0,r*.42)
     for(let j=0;j<3;j++){
      c.rotate(T/3);const v=t*8*z.sign
      arc(iris,r*.24,0,0,r*.77,v,v+1.7)
      const drag=(t*2+j*.33)%1,ang=v-drag*z.sign
      rect(mint,(1.1-.68*drag)*r*cos(ang)-4,(1.1-.68*drag)*r*sin(ang)-4,9,9)
      arc(violet,7,0,0,r*.85,v,v+.91)
      const core=v-z.sign*.86
      line(iris,11,r*.75*cos(v),r*.75*sin(v),r*.44*cos(core),r*.44*sin(core))
      dot(white,r*.77*cos(v),r*.77*sin(v),5)
     }
     break
    case 'pinball':{
     // The last two positions follow the same reflected path as the pinball.
     const h=z.a+(i-(z.level-1)/2)*.28
     const bounce=v=>857-abs(((v-43)%1628+1628)%1628-814)
     for(let j=1;j<=2;j++){
      const f=sat(u-.019*j),v=1110*f+1330*f*f
      const x=bounce(z.o.x+v*cos(h))-b.x,y=bounce(z.o.y+v*sin(h))-b.y
      rect(j===1?ash:silver,x-5,y-5,10,10)
     }
     orb(ash,0,0,36);dot(silver,-5,-6,28);dot(white,-14,-16,11)
     const walls=[b.x,b.y,900-b.x,900-b.y],near=min(...walls)
     if(near<75){
      c.rotate(walls.indexOf(near)*PI/2)
      pair(s=>line(gold,7,-near+5,s*20,-near+18,s*40))
      glint(-22,8,19,gold)
     }
     break
    }
    case 'crane2':
     if(z.sign<0)c.scale(-1,1)
     face(ice,-9,0,-42,12+f*9,-8,15)
     face(white,-43,-16,3,0,26,-29,44,-21,28,-20,12,22,-15,15)
     face(silver,-7,13,-21,-30+f*19,19,-3);break
    case 'paperFrog':
     pair(s=>face(green,20*s,3,44*s,8+f*7,25*s,26))
     face(mint,-44,19,-30,-13,0,-28,30,-13,44,19)
     pair(s=>face(white,0,8,26*s,-10,34*s,25))
     dot(ink,-12,-7,5);dot(ink,12,-7,5);break
    case 'paperBoat':
     c.rotate(f*.22)
     face(white,-54,-5,-29,24,29,24,54,-5)
     face(silver,-29,-6,0,-37,29,-6)
     line(ash,5,-25,0,0,19,25,0)
     line(ice,6,-30,23,0,29+4*f,27,23);break
    case 'digger':
     c.rotate(atan2(b.y-z.center.y,b.x-z.center.x)+z.sign*PI/2+PI*u*u)
     orb(blue,0,0,29,23);orb(iris,19,0,13)
     pair(s=>line(ink,7,-11,s*10,-4,s*27,13,s*(30+5*f)))
     pair(s=>{face(gold,9,0,-22,0,-32,s*(21+6*f),0,s*22);line(orange,5,17,s*10,30,s*15)})
     line(mint,6,-18,0,13,0);break
   }
  })
 }
 if(name==='Prism'){
  const {x,y}=parts[0].c
  local(x,y,z.a,()=>{
   face(ice,-27,-32,-27,32,31,0)
   line(blue,7,-21,24,18,2);line(white,7,-19,-17,11,0)
   if(abs(u-.5)<.1)glint(12,0,17,white)
  })
 }
 c.restore()
 return true
}
