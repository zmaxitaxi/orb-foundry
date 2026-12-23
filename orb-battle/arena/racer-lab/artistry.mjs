// Put these effects in the cleared chamber. The score and the wall labels stay exposed.
import {ORB_RACE_ARTIST_PAINTINGS as paintings} from './legacy/orb-race.js'
const ink='#151629',tau=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n))
const floor=(rect,layer)=>rect.y+rect.height*(.25+.1425*Math.min(4,layer))
function line(c,color,width,...points){
 c.beginPath();for(const pt of points)c.lineTo(...pt)
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function dot(c,x,y,r,color,border=0){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
 if(border){c.lineWidth=border;c.strokeStyle=ink;c.stroke()}
}
function chamber(c,rect,y){
 c.save();c.beginPath();c.rect(rect.x,rect.y,rect.width,y-rect.y);c.clip()
 c.lineJoin=c.lineCap='round'
}
function cloud(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r)
 for(const [rise,color] of [[.1,ink],[0,'#435585'],[-.18,'#688ac1']]){
  dot(c,-.82,rise,.53,color);dot(c,0,rise-.2,.73,color);dot(c,.82,rise,.53,color)
  c.fillStyle=color;c.fillRect(-.82,rise-.05,1.64,.58)
 }
 c.restore()
}
function weather(c,p,x,y,r,rect,t){
 const base=floor(rect,p.raceLayerIndex),progress=p.raceRainActive?1:clamp(1-(p.raceRainNextStartAt-t)/1.1)
 if(!progress)return
 chamber(c,rect,base)
 const strength=p.raceRainActive?clamp((5-p.raceRainElapsed)*4):progress
 const tint=c.createLinearGradient(0,rect.y,0,base)
 tint.addColorStop(0,'#26406ea6');tint.addColorStop(1,'#65d5ff49')
 c.globalAlpha=strength;c.fillStyle=tint;c.fillRect(rect.x,rect.y,rect.width,base-rect.y)
 const cx=rect.x+rect.width*.5+Math.sin(1.6*t)*.52*r
 cloud(c,cx,rect.y+1.25*r,r*strength)
 if(p.raceRainActive){
  for(let i=0;i<22;i++){
   const f=(i*.619+t*(1.8+i%3*.19))%1
   const xx=rect.x+rect.width*((.414*i)%1)+.85*r*(1-f), yy=rect.y+(base-rect.y)*f
   line(c,i%3?'#2986de':'#effbff',r*.073,[xx,yy],[xx-r*.087,yy+.45*r])
  }
  for(const d of p.raceRainDrops||[]){
   const u=clamp(d.age/.26)
   if(u===1)continue
   const xx=rect.x+d.x*rect.width
   c.globalAlpha=(1-u)*strength
   for(const s of [-1,1])dot(c,xx+s*r*u,base-.65*r*Math.sin(u*Math.PI),r*.115,'#0b82df')
  }
 }
 c.restore()
}
function roots(c,p,x,y,r,t,rect){
 const active=p.raceTreeRootsActive
 const amount=active?clamp((t-p.raceTreeRootsUntil+5)*2.5):clamp((p.raceTreeRootsFadeUntil-t)/2)
 if(!amount)return
 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=amount
 const side=x<rect.x+rect.width*.5?-1:1
 const edge=rect.x+rect.width*(side<0?.034:.966)
 const depths=p.raceTreeRootLayerDrain||[]
 const start=floor(rect,p.raceLayerIndex)
 // Run the thread down the edge to avoid drawing across the health numbers.
 let from=[x,y+r*.7]
 for(let i=0;i<depths.length;i++){
  if(!(depths[i]>0))continue
  const yy=floor(rect,i),end=[edge,yy], elbow=[edge-side*.32*r,yy-.33*r]
  for(const [col,w] of [['#653616',.18],['#85bc31',.073]]){
   line(c,col,r*w,from,...(from[0]===x?[[x-side*.74*r,start-.31*r]]:[]),elbow,end,[edge-side*r*1.39,yy])
  }
  const pulse=1-clamp((p.raceTreeRootNextTickAt-t)/.25)
  dot(c,edge-side*r*1.39*pulse,yy,.112*r,'#f1ff94')
  from=end
 }
 c.restore()
}
function jackpot(c,p,d,rect,idx,t){
 const remaining=p.raceJackpotSpinUntil-t
 if(remaining<-.88||!(p.raceJackpotSpinUntil>0))return
 const width=rect.width*.19,h=width*.32
 // A fixed dock makes the result legible even as the ball crosses midfield.
 const x=rect.x+rect.width*(idx===0?.84:.16),y=rect.y+h*.84
 const dx=Math.max(0,Math.abs(x-(rect.x+p.raceX*rect.width))-width/2)
 const dy=Math.max(0,Math.abs(y-(rect.y+p.raceY*rect.height))-h/2)
 const clear=clamp(Math.hypot(dx,dy)/(rect.width*.07))
 c.save();c.translate(x,y);c.scale(width/3,h);c.globalAlpha=clamp((remaining+.88)*5)*(.2+.8*clear)
 c.fillStyle=ink;c.fillRect(-1.54,-.54,3.08,1.08)
 for(let j=0;j<3;j++){
  const rolling=remaining>(2-j)*.145,face=(!rolling&&p.raceJackpotPendingSlots||p.raceJackpotSlots)?.[j]
  c.save();c.translate(j-1,0);c.beginPath();c.rect(-.453,-.44,.906,.88);c.clip()
  c.fillStyle='#fff8dc';c.fillRect(-.5,-.5,1,1)
  c.textAlign='center';c.textBaseline='middle'
  const options=['unlucky','medium','lucky'],offset=rolling?(t*9+j*.61)%3:0
  for(let k=-1;k<=1;k++){
   const symbol=rolling?options[(3+k+Math.floor(offset))%3]:face
   c.save();c.translate(0,k-offset%1);c.scale(.01,.01)
   c.fillStyle=({unlucky:'#9c3555',medium:'#1871c8',lucky:'#0b8852'})[symbol]||ink
   c.font='bold 57px Arial';c.fillText(({unlucky:'½',medium:'2',lucky:'10'})[symbol]||'–',0,3,83)
   c.restore()
  }
  c.restore()
 }
 if(remaining<0&&p.raceJackpotTier!=='bust'){
  const u=-remaining/.88
  for(let i=0;i<8;i++){
   c.save();c.translate((i-3.5)*(.45+.42*u),-.48-u*(1.8+i%3)+u*u*5)
   c.scale(.22+.78*Math.abs(Math.cos(i+u*10)),1);dot(c,0,0,.14,'#ffcc17',.035);c.restore()
  }
 }
 c.restore()
}
function friend(c,kind,x,y,r,t,hit){
 c.save();c.translate(x,y);c.scale(r,r)
 if(kind==='fairy'){
  for(const s of [-1,1]){
   c.save();c.scale(s,1);c.rotate(-.6+.54*Math.sin(t*24))
   c.beginPath();c.ellipse(.93,0,.84,.36,0,0,tau);c.fillStyle='#a8f6fa';c.fill();c.lineWidth=.098;c.strokeStyle=ink;c.stroke();c.restore()
  }
  dot(c,0,0,.77,'#df75f0',.11)
 }else{
  c.scale(1+.16*hit,1-.13*hit)
  for(const s of [-1,1])line(c,ink,.28,[s*.53,-.62],[s*.78,-1.06])
  dot(c,0,0,1,'#f35441',.11)
 }
 for(const s of [-1,1])dot(c,s*.28,-.05,.105,ink)
 c.restore()
}
function paint(c,p,d,rect,r,t){
 const base=floor(rect,p.raceLayerIndex)
 chamber(c,rect,base)
 const drawings=p.raceArtistDrawings||[]
 const current=p.raceArtistActivePainting
 if(current){
  const col=paintings[current.index]?.colors[1]||ink
  c.beginPath();c.arc(rect.x+current.x*rect.width,base-r,r*.83,-tau/4,tau*(clamp(current.progress)-.25));c.lineWidth=.146*r;c.strokeStyle=col;c.stroke()
 }
 for(const a of drawings){
  const x=rect.x+a.x*rect.width
  c.save();c.globalAlpha=clamp(a.opacity??1)
  if(a.name==='BLOOM'){
   const size=(a.scale||.35)*r
   line(c,'#168549',.116*r,[x,base],[x,base-size*1.36])
   c.translate(x,base-1.36*size);c.rotate(.33*Math.sin(t*3))
   for(let j=0;j<6;j++){c.rotate(tau/6);dot(c,size*.43,0,.31*size,'#f34788')}
   dot(c,0,0,.29*size,'#ffd836',.058*size)
  }else if(a.name==='STORM')cloud(c,x,rect.y+1.25*r,r)
  c.restore()
 }
 for(const strike of p.raceArtistStormStrikes||[]){
  if(!strike.triggered)continue
  const src=drawings.find(a=>a.id===strike.sourceDrawingId)
  const x=rect.x+strike.x*rect.width,a=rect.x+(src?.x??strike.x)*rect.width
  const pts=[[a,rect.y+1.55*r],[(a+x)*.5-r*.55,(rect.y+base)*.5],[x+r*.37,base-r*.96],[x,base]]
  c.save();c.globalAlpha=1-clamp(strike.age/strike.lifetime)
  line(c,'#452a86',r*.24,...pts);line(c,'#ffec63',r*.114,...pts);c.restore()
 }
 for(const q of p.raceArtistSummons||[]){
  const x=rect.x+q.x*rect.width,attack=clamp((q.nextAttackAt-t)/q.attackInterval)
  const hit=q.attacks?clamp((attack-.69)/.31):0
  const y=base-r*.73-(q.kind==='fairy'?r*(.67+.9*Math.abs(Math.sin(q.pathPhase))):r*(1-q.spawnProgress)*1.4)
  if(hit)line(c,q.kind==='fairy'?'#cf48e2':'#e74332',r*.126,[x-r*hit,base],[x,base-r*.43],[x+r*hit,base])
  friend(c,q.kind,x,y,r*.68,t,hit)
 }
 c.restore()
}
export function artistry(r){
 r.drawRaceRainOrb=weather
 r.drawRaceArtistPaintings=paint
 r.drawRaceSlotMachine=jackpot
 const body=r.drawRaceOrb.bind(r)
 r.drawRaceOrb=(c,p,d,x,y,z,t,rect)=>{
  if(p.raceOrbId==='tree'&&!p.raceFinishExploded)roots(c,p,x,y,z,t,rect)
  body(c,p,d,x,y,z,t,rect)
 }
 // Coin trails use the simulation's original points and lifetime.
 const trail=r.drawRaceTrail.bind(r)
 r.drawRaceTrail=(c,p,d,rect,z)=>{
  if(p.raceOrbId!=='jackpot')return trail(c,p,d,rect,z)
  for(const point of p.raceTrail||[]){
   if(!point.money)continue
   c.save();c.translate(rect.x+point.x*rect.width,rect.y+point.y*rect.height)
   c.globalAlpha=clamp(1-point.age/.6);c.scale(.28+Math.abs(Math.cos(point.age*17))*.72,1)
   dot(c,0,0,.21*z,'#ffd230',.052*z);c.restore()
  }
 }
}
