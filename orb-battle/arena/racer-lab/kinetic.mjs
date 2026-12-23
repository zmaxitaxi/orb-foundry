import {reserveNumbers} from './reserve-count.mjs'
// Motion and number racers. Every phase comes from the replay, never wall time.
import {groups} from './lineup.mjs'
const numbers=new Set([...groups.Numbers.split(' '),...reserveNumbers])
const tau=2*Math.PI,sat=v=>Math.max(0,Math.min(1,v))
function line(c,col,w,...v){
 c.beginPath();c.moveTo(v[0],v[1])
 for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function dot(c,col,x,y,r){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
export function kinetic(r){
 const trails=new Map(),recent=new Map(),observe=r.observe
 r.observe=e=>{
  observe(e)
  if(e.type==='race-bounce'&&e.surface==='number-line')recent.set(e.fighterId,{time:e.time,broken:e.layerBroken,index:e.layerIndex})
 }
 const unit=r.drawRaceOrbUnit.bind(r)
 r.drawRaceOrbUnit=(c,d,x,y,z,p,t)=>{
  const hit=recent.get(p?.id),age=t-hit?.time
  if(!numbers.has(d.id)||!(age>=0&&age<.13))return unit(c,d,x,y,z,p,t)
  const k=Math.sin(Math.PI*Math.sqrt(age/.13))*(.05+.055*sat(Math.log2(1+(p.raceDamage||0))/10))
  c.save();c.translate(x,y+z);c.scale(1+k,1-k);c.translate(-x,-y-z)
  unit(c,d,x,y,z,p,t);c.restore()
 }
 return (c,p,d,x,y,z,t,b,front)=>{
  const id=p.raceOrbId,h=recent.get(p.id)
  if(!z||p.raceLayerIndex>=4||p.raceFinishExploded||p.raceCageActive||p.raceDestroyedByHydrogenBomb||p.raceDestroyedByAllInOne)return
  if(h&&h.x==null)h.x=x
  const age=t-h?.time,floor=b.y+b.height*(.25+.1425*p.raceLayerIndex)
  c.save();c.beginPath();c.rect(b.x+4,b.y+4,b.width-8,floor-b.y-5);c.clip()
  c.lineCap='round';c.lineJoin='round'
  if(!front){
   if(id==='orbital'&&p.raceOrbiters>9){
    const u=sat((p.raceOrbiters-9)/20)
    c.globalAlpha=u
    const sky=c.createRadialGradient(x,y,z*.5,x,y,b.width*.75)
    sky.addColorStop(0,'#254c82');sky.addColorStop(1,'#111e45')
    c.fillStyle=sky;c.fillRect(b.x,b.y,b.width,floor-b.y)
    for(let i=0;i<42;i++){
     const a=t*.35+i*2.4,r=z*(2.96+((i*47)%29)*.44)
     c.globalAlpha=u*(.56+.4*Math.cos(2*t+i))
     dot(c,'#c8faff',x+Math.cos(a)*r,y+Math.sin(a)*r,1.4+i%3*.74)
    }
   }
   if(id==='whirlwind'){
    const u=sat((p.raceWhirlwindRotationSpeed-1)/11)
    if(u>.05){
     c.globalAlpha=u*.88
     const g=c.createLinearGradient(0,b.y,0,floor)
     g.addColorStop(0,'#62c7e0');g.addColorStop(1,'#d1f6f9')
     c.fillStyle=g;c.fillRect(b.x,b.y,b.width,floor-b.y)
     for(let j=0;j<13;j++){
      const f=(j*.618+t*.86)%1,a=t*7+j*3.8,span=z*(.63+3.6*f)
      const xx=x+Math.sin(a)*span,yy=floor-(floor-y+z*2.2)*f
      c.globalAlpha=u*Math.sin(f*Math.PI)
      line(c,j%3?'#247d92':'#fff',4,xx,yy,xx+Math.cos(a)*span*.22,yy-6)
     }
     // Counter-rotating ribbons frame the actual six contact points.
     for(let j=0;j<5;j++){
      const f=(t*1.5+j*.2)%1,ry=z*(.16+.23*f),rx=z*(1.1+f*(1.4+2*u))
      c.globalAlpha=u*Math.sin(f*Math.PI)*.68
      c.beginPath();c.ellipse(x,y+z*(1.95-4.1*f),rx,ry,-.15,t*8+j,t*8+j+4.9)
      c.strokeStyle=j%2?'#0e829e':'#ffffff';c.lineWidth=z*(.08+.09*u);c.stroke()
     }
    }
   }
   if(id==='speed'){
    const u=sat((p.raceSpeed-12)/88)
    // Place echoes on the recorded trail, including after a reversal.
    const trail=(trails.get(p.id)||[]).filter(q=>t>q.t&&t-q.t<.17)
    trail.unshift({x,y,t})
    trails.set(p.id,trail)
    for(let i=1;i<=3&&u>.1;i++){
     const point=trail.find(a=>t-a.t>=.026*i)
     if(!point)continue
     c.globalAlpha=u*(4-i)*.075
     dot(c,'#107aff',point.x,point.y,z*(1-i*.09))
    }
   }
   if(h&&!h.broken&&age>=0&&age<.31){
    const f=age/.31,s=Math.sin(f*Math.PI)
    if(id==='speed'&&p.raceSpeed>=40){
     c.globalAlpha=(1-f)*.83;c.strokeStyle='#4ebaff';c.lineWidth=4
     c.beginPath();c.ellipse(h.x,floor,z*(.8+3*f),z*(.3+f),0,Math.PI,tau);c.stroke()
    }
    if(id==='slammy'||id==='grower'||id==='gravity'){
     const u=sat(id==='slammy'?p.raceDamage/45:id==='grower'?(p.raceOrbScale-1)/2:p.raceGravityLevel/40)
     c.globalAlpha=(1-f)*u
     for(let j=-4;j<=4;j++){
      if(j===0)continue
      dot(c,id==='gravity'?'#8463dc':'#655449',h.x+z*j*.37*(1+f),floor-z*(.06+s*(.32+Math.abs(j)%3*.28)),z*.078)
     }
     if(id==='slammy')for(const sign of [-1,1]){
      const end=h.x+sign*z*(1.1+2.4*u)*Math.sqrt(f)
      line(c,'#4c2225',4,h.x,floor-3,(end+h.x)/2,floor-5,end-sign*14,floor-16,end,floor-7)
     }
    }
   }
   if(id==='gravity'&&p.raceVy>0&&floor-y<z*3){
    const u=sat(p.raceGravityLevel/35)*sat((3-(floor-y)/z)/2)
    for(let j=0;j<8;j++)dot(c,'#9268bd',x+z*(j-3.5)*.66,floor-3-z*u*(.3+.25*(j%3)),2.8*u)
   }
   if(id==='sticky'){
    const f=(t-p.raceStickyUntil)/.17
    if(p.raceStickyUntil>0&&f>0&&f<1&&floor-y<z*3.7){
     for(const s of [-1,1])line(c,'#ef8612',7*(1-f),x+s*z*.62,y+z*.56,x+s*z*.48,(floor+y+z)/2,x+s*z*.91,floor)
    }
   }
  }else if(id==='grower'&&p.raceOrbScale>1.4){
   const u=sat((p.raceOrbScale-1.4)/2.1)
   c.translate(x,y);c.scale(z,z)
   for(let i=0;i<5;i++){
    c.rotate(2.4)
    const len=sat(u*2-i*.21)
    if(len>0)line(c,'#50920f',.038,.96,0,.96-.24*len,.09*len,.96-.5*len,-.08*len)
   }
  }else if(id==='piercer'){
   c.translate(x,y);c.scale(z,z)
   const u=sat(p.raceDamage/12)
   line(c,'#eefaff',.16,-.4,-.22,0,.23,.4,-.22)
   if(u>.2){
    c.beginPath();c.moveTo(-.34,.91);c.lineTo(0,1+u*.63);c.lineTo(.34,.91);c.fillStyle='#29c7ff';c.fill()
    line(c,'#fff',.09,0,.91,0,1+u*.37)
   }
  }else if(id==='snake'){
   for(const q of [p,...(p.raceSnakeOrbs||[])]){
    const count=q.raceSnakeTailOrbs||0,path=q.raceSnakePath||[]
    for(let i=0;i<count;i++){
     const pt=path[Math.max(0,path.length-1-(i+1)*5)]
     if(!pt)continue
     const wave=Math.max(0,Math.cos(i*.52-t*7))**4
     if(wave>.1)dot(c,'#9bf94c',b.x+pt.x*b.width,b.y+pt.y*b.height,z*.22*wave)
    }
    if(count<16)continue
    c.save();c.translate(b.x+q.raceX*b.width,b.y+q.raceY*b.height)
    c.rotate(Math.atan2(q.raceVy*b.height,q.raceVx*b.width));c.scale(z,z)
    for(const s of [-1,1]){
     c.save();c.scale(1,s)
     c.beginPath();c.moveTo(-.05,.87);c.quadraticCurveTo(-.62,1.13,-.98,1.22);c.lineTo(-.63,.64);c.closePath()
     c.fillStyle='#e5ff9b';c.fill();c.strokeStyle='#102f25';c.lineWidth=.08;c.stroke()
     dot(c,'#ddff84',.44,.3,.14);dot(c,'#15372a',.48,.3,.066)
     c.restore()
    }
    c.restore()
   }
  }
  c.restore()
 }
}
