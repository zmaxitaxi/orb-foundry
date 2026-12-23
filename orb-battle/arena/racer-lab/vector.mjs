import {raceCommanderDronePosition} from './legacy/simulation.js'
import {ORB_RACERS} from './legacy/orb-race.js'
import {mark} from './marks.mjs'
const tau=Math.PI*2,ink='#161524',clamp=x=>Math.max(0,Math.min(1,x))
const Y=(r,y)=>r.y+r.height*(y<.25?y:.25+(y-.25)*.75)
function local(c,x,y,z,angle=0){
 c.save();c.translate(x,y);c.scale(z,z);c.rotate(angle);c.lineCap='round';c.lineJoin='round'
}
function circle(c,x,y,r,col,w=0,border=ink){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
 if(w){c.lineWidth=w;c.strokeStyle=border;c.stroke()}
}
function trace(c,col,w,...v){
 c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function poly(c,col,...v){
 c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
 c.closePath();c.fillStyle=col;c.fill()
}
function disk(c,col){circle(c,0,0,1,col,.087)}
function hole(c,t,active){
 const z=active?1.5:1
 c.scale(z,z);c.rotate(-.32)
 for(let j=0;j<2;j++){
  c.beginPath();c.ellipse(0,0,1.65+j*.19,.42+j*.07,0,Math.PI,2*Math.PI)
  c.lineWidth=j?.06:.18;c.strokeStyle=j?'#6738c7':'#be8aff';c.stroke()
 }
 disk(c,'#0d071e')
 c.beginPath();c.ellipse(0,0,1.65,.42,0,0,Math.PI);c.lineWidth=.14;c.strokeStyle='#a276ff';c.stroke()
 circle(c,1.65*Math.cos(t*4),.42*Math.sin(t*4),.099,'#f3cdff')
}
function comet(c,large,t){
 for(let j=-2;j<=2;j++){
  const d=2.4+.36*Math.sin(t*17+j*3)+.46*(2-Math.abs(j)),a=j*.34
  poly(c,j%2?'#ffb523':'#ff5224',a-.31,.35,a,d,a+.31,.35)
 }
 circle(c,0,0,1,large?'#4a1529':'#ff8024',.11)
 if(large){
  circle(c,0,0,.83,'#ff642f');circle(c,0,0,.62,'#ffde69');circle(c,0,0,.45,'#fff4d8')
 }
}
export function vector(r){
 const unit=r.drawRaceOrbUnit.bind(r),tactical=r.drawRaceTacticalOrb.bind(r)
 let clock=0
 const outer=r.drawRaceOrb.bind(r)
 r.drawRaceOrb=(c,p,d,x,y,z,t,b)=>{
  clock=t
  if(p.raceCageActive){
   const left=b.x+b.width*p.raceCageLeft,right=b.x+b.width*p.raceCageRight
   const top=Y(b,p.raceCageTop),bottom=Y(b,p.raceCageBottom)
   c.save();c.strokeStyle='#495977';c.lineWidth=5;c.strokeRect(left,top,right-left,bottom-top)
   for(let i=1;i<5;i++)trace(c,'#49597760',4,left+i*(right-left)/5,top,left+i*(right-left)/5,bottom)
   c.restore()
  }
  outer(c,p,d,x,y,z,t,b)
 }
 r.drawRaceOrbUnit=(c,d,x,y,z,p,t=0)=>{
  const id=d.id
  if(!['crusher','black-hole','meteor','magnet','reality-bomb','lag','snowball','hydrogen-bomb','shrapnel','commander','architect','pancake','sawblade','ricochet'].includes(id))return unit(c,d,x,y,z,p,t)
  local(c,x,y,z)
  if(id==='black-hole')hole(c,t,p?.raceBlackHoleActive)
  else{
   disk(c,d.color)
   if(['magnet','reality-bomb','lag','hydrogen-bomb'].includes(id))mark(c,id,0,0,1,d.color,t)
   if(id==='commander')for(let j=0;j<2;j++)trace(c,'white',.115,-.45,j*.34-.04,0,j*.34-.34,.45,j*.34-.04)
   if(id==='shrapnel')for(let j=0;j<3;j++){c.rotate(tau/3);poly(c,'#fff5cf',.18,-.12,.73,0,.18,.12)}
   if(id==='architect'){trace(c,'#ffe086',.145,-.48,.38,0,-.47,.48,.38);trace(c,'#ffe086',.108,-.28,.08,.28,.08)}
   if(id==='crusher')for(let j=0;j<2;j++)trace(c,'#fff',.118,-.44,-.34+j*.37,0,-.08+j*.37,.44,-.34+j*.37)
   if(id==='meteor')circle(c,0,0,.52,'#ff6620')
  }
  c.restore()
 }
 r.drawRaceWeaponMount=()=>{}
 r.drawRaceLagGlitchOverlay=(c,p,x,y,z,t)=>{
  local(c,x,y,z);for(let i=0;i<3;i++){
   const a=Math.sin(i*8+Math.floor(t*19))
   trace(c,i===1?'#fd4286':'#4dffc5',.088,a-.47,i*.4-.4,a+.47,i*.4-.4)
  }c.restore()
 }
 r.drawRacePancakeOrb=(c,p,x,y,z,t)=>{
  local(c,x,y,z,Math.PI*(p.racePancakeFlipProgress||0)*(p.racePancakeSide||1))
  disk(c,'#f7ad48');trace(c,'#8c421b',.109,-.71,.18,.71,.18)
  c.fillStyle='#fff3a6';c.fillRect(-.26,-.43,.52,.4);c.restore()
 }
 r.drawRaceTacticalOrb=(c,p,x,y,z,t,b)=>{
  if(p.raceOrbId==='roulette')return tactical(c,p,x,y,z,t,b)
  if(p.raceOrbId==='commander')for(let i=0;i<2;i++){
   const q=raceCommanderDronePosition(p,i,t)
   local(c,b.x+b.width*q.x,Y(b,q.y),q.radius*b.width,.11*Math.sin(5*t+i))
   trace(c,ink,.27,-1.27,0,1.27,0);circle(c,0,0,.79,'#2362bc',.13)
   circle(c,0,0,.28,'#97fcff')
   for(const s of [-1,1])trace(c,ink,.14,s*1.2-.46,-.29,s*1.2+.46,-.29)
   c.restore()
  }
  r.drawRaceOrbUnit(c,ORB_RACERS[p.raceOrbId],x,y,z,p,t)
 }
 r.drawRaceTacticalEffects=(c,p,b,z,t)=>{
  for(const a of p.raceArchitectStructures||[]){
   local(c,b.x+b.width*a.x,Y(b,a.y),z,a.angle||0)
   if(a.type==='bumper'){circle(c,0,0,.94,'#ffc841',.14);circle(c,0,0,.56,ink)}
   else{trace(c,ink,.37,-2.6,0,2.6,0);trace(c,'#ffcf42',.16,-2.5,0,2.5,0)}c.restore()
  }
  for(const q of [...p.raceCommanderProjectiles||[],...p.raceShrapnelFragments||[]]){
   local(c,b.x+b.width*q.x,Y(b,q.y),z,Math.atan2(q.vy,q.vx))
   poly(c,'#ff9634',-.91,-.12,-.4,0,-.91,.12,.24,0)
   poly(c,ink,-.31,-.19,.45,0,-.31,.19);c.restore()
  }
 }
 r.drawRaceBlackHoleEffects=(c,p,b,z,t)=>{
  for(const m of p.raceBlackHoleTeleportMarks||[]){
   const f=clamp(m.age/.54)
   if(f===1)continue
   local(c,b.x+b.width*m.x,Y(b,m.y),z);c.globalAlpha=1-f
   c.beginPath();c.ellipse(0,0,1.2*(1-f),1.38,0,0,tau);c.strokeStyle='#8651f9';c.lineWidth=.15;c.stroke();c.restore()
  }
 }
 r.drawRaceMeteorHorn=()=>{}
 r.drawRaceMeteorProjectiles=(c,p,b,z)=>{
  c.save();c.beginPath();c.rect(b.x,b.y,b.width,b.height*(.25+.1425*p.raceLayerIndex));c.clip()
  for(const [units,large] of [[p.raceMeteorProjectiles,false],[p.raceMeteorGiantProjectiles,true]])for(const q of units||[]){
   local(c,b.x+q.x*b.width,Y(b,q.y),Math.max(9,q.radius*b.width),Math.atan2(q.vy,q.vx)+Math.PI/2)
   comet(c,large,clock);c.restore()
  }
  c.restore()
 }
 r.drawRaceMeteorBurns=(c,p,b,i,y,h,t)=>{
  for(const a of p.raceMeteorBurns||[])if(a.layerIndex===i)for(const q of a.patches||[]){
   const u=b.x+b.width*q.x
   c.save();c.globalAlpha=clamp((a.until-t)*2)
   poly(c,'#ff5f1d',u-14,y,u,y-12-8*Math.sin(t*16+u),u+14,y)
   c.restore()
  }
 }
 r.drawRaceDrillProjectiles=(c,p,d,b,z)=>{
  for(const q of p.raceDrillProjectiles||[]){
   local(c,b.x+b.width*q.x,Y(b,q.y),z);poly(c,ink,-.46,-.6,.46,-.6,0,.72)
   for(let i=0;i<3;i++){const h=(clock*4+i/3)%1;trace(c,'#82efaf',.07,-.39*(1-h),h-.4,.39*(1-h),h-.55)}c.restore()
  }
 }
 r.drawRaceBatarangProjectiles=(c,p,d,b,z)=>{
  for(const q of p.raceBatarangProjectiles||[]){
   local(c,b.x+b.width*q.x,Y(b,q.y),z,clock*9)
   for(let i=0;i<3;i++){c.rotate(tau/3);poly(c,ink,-.18,-.18,.76,0,0,.2)}c.restore()
  }
 }
 r.drawRaceBatmanGrapple=(c,p,b)=>{
  const a=p.raceBatmanGrapple
  if(a)trace(c,ink,3,b.x+p.raceX*b.width,b.y+p.raceY*b.height,b.x+a.anchorX*b.width,Y(b,a.anchorY))
 }
}
