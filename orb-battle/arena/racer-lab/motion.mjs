import {flare} from './flare.mjs'
// Local coordinates are measured in body radii. No clocks outside the replay.
import {ORB_RACERS} from './legacy/orb-race.js'
import {RACE_ORBITAL_ORBS_PER_RING,raceOrbitalOrbPosition,raceWhirlwindOrbPosition} from './legacy/simulation.js'
import {suns,color} from './ids.mjs'
const tau=Math.PI*2,ink='#13121c',white='#fff',clamp=n=>Math.max(0,Math.min(1,n))
function disc(c,x,y,r,fill,border=0,edge=ink){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()
 if(border){c.lineWidth=border;c.strokeStyle=edge;c.stroke()}
}
function line(c,col,w,...a){
 c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function body(c,col){
 disc(c,0,0,1,col,.092)
 c.save();c.beginPath();c.arc(0,0,.952,0,tau);c.clip()
 c.beginPath();c.arc(0,0,1,0,tau);c.arc(-.13,-.24,1.04,0,tau,true)
 c.fillStyle='#13052a31';c.fill('evenodd');c.restore()
}
function solar(c,p,t){
 const id=p.raceOrbId,[name,dark,light]=suns[id],key='race'+name+'Sun',active=p[key+'Active']
 const f=active?1:clamp(1-((p[key+'NextReadyAt']??t+5)-t)/5)
 const kick=active?clamp(1-(t-p[key+'ActiveUntil']+5)/.32):0
 const hot=active?.87+.1*Math.sin(t*12):f**3
 if(hot>.05&&!(active&&id==='purple-sun')){
  c.save();c.rotate(t*.5)
  for(let j=0;j<8;j++){
   c.rotate(tau/8)
   const len=hot*(.21+.12*(j%2)+.09*Math.sin(j*4+t*9)+kick*.58)
   c.fillStyle=dark;c.beginPath();c.moveTo(1.09,-.105*hot);c.lineTo(1.1+len,0);c.lineTo(1.09,.105*hot);c.fill()
  }
  c.restore()
 }
 body(c,color(id,f*.73))
 // A single growing core is the charge meter.
 if(f>.05)disc(c,0,0,.57*f**2,active?white:light)
}
function satellites(c,p,t,rect,z,col){
 const wind=p.raceOrbId==='whirlwind',n=wind?6:Math.min(p.raceOrbiters,RACE_ORBITAL_ORBS_PER_RING)
 for(let i=0;i<n;i++){
  const q=(wind?raceWhirlwindOrbPosition:raceOrbitalOrbPosition)(p,i,t)
  const a=Math.atan2(q.offsetY,q.offsetX),r=q.ringRadius*rect.width/z
  c.save();c.rotate(a)
  if(wind){
   c.beginPath();c.moveTo(r-.27,0);c.quadraticCurveTo(r-.42,-.8,r*.6,-r*.78)
   c.quadraticCurveTo(r+.22,-.93,r+.28,0);c.closePath();c.fillStyle='#2e98ad';c.fill()
   disc(c,r,0,.29,'#bff5ff',.084)
  }else{
   if(!i){c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=.068;c.strokeStyle='#21859b';c.stroke()}
   const load=1+Math.floor((p.raceOrbiters-1-i)/RACE_ORBITAL_ORBS_PER_RING)
   const trail=Math.min(tau/n*.85,.2+n*.036)
   c.beginPath();c.arc(0,0,r,-trail,0);c.lineWidth=.17;c.strokeStyle='#27c9ef88';c.stroke()
   const size=Math.min(.32,5.5/n)
   disc(c,r,0,size,load>1?'#246bee':col,.065)
   if(n>4)disc(c,r-.035,-.035,size*(load>1?.62:.32),'#eaffff')

  }
  c.restore()
 }
 body(c,col)
 if(wind){
  c.rotate(p.raceWhirlwindRotation||0)
  for(let i=0;i<3;i++){
   c.rotate(tau/3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.25,-.58,.72,-.1);c.quadraticCurveTo(.42,-.19,0,0);c.fillStyle='#154558';c.fill()
  }
 }else{
  const f=clamp(p.raceOrbiters/25)
  disc(c,0,0,.26+.43*f,ink)
  disc(c,0,0,.1+.36*f,'#59efff')
  if(f>.55)disc(c,0,0,.24,'#fff')
 }
}
function absorber(c,p,t,z,x,rect,col){
 const history=p.raceRouletteAbsorbedOrbHistory||[],id=history.at(-1)
 const source=ORB_RACERS[id]?.color||col
 const f=clamp(1-((p.raceRouletteAbsorbingUntil||0)-t)/1.2)
 const pull=Math.sin(f*Math.PI),snap=Math.sin(clamp((f-.75)*4)*Math.PI)
 const side=x<rect.x+rect.width/2?1:-1
 if(f<1){
  const u=1-f*f,dx=side*4.25*u,dy=-.85*Math.sin(tau*f)
  c.save();c.globalAlpha=.75
  c.beginPath();c.moveTo(0,-.11);c.quadraticCurveTo(dx*.55,dy+pull,dx,dy);c.quadraticCurveTo(dx*.55,dy+.27+pull,0,.11)
  c.fillStyle=source;c.fill();c.restore()
  disc(c,dx,dy,.63*u+.06,source,.085)
  if(id==='black-hole'&&u>.25){
   c.save();c.translate(dx,dy);c.rotate(-.44);c.beginPath();c.ellipse(0,0,u*.94,u*.21,0,0,tau);c.lineWidth=.11;c.strokeStyle='#9c72ff';c.stroke();c.restore()
  }
 }
 c.scale(1+snap*.13,1+snap*.13);body(c,col)
 const n=Math.min(6,history.length)
 for(let i=0;i<n;i++){
  c.beginPath();c.arc(0,0,.815,t*.56+i*tau/n+.04,t*.56+(i+1)*tau/n-.04)
  c.strokeStyle=ORB_RACERS[history[history.length-1-i]]?.color||ink;c.lineWidth=.16;c.stroke()
 }
 const radius=.33+.28*pull+.04*Math.sin(t*4)-snap*.16
 disc(c,side*pull*.15,0,radius,ink,.068,white)
 if(snap>.02)disc(c,0,0,.25*snap,source)
}
export function motion(r){
 tools(r)
 r.drawRacePurpleSunBeam=flare
 const nativeTactical=r.drawRaceTacticalOrb.bind(r)
 r.drawRaceTacticalOrb=(c,p,x,y,z,t,rect)=>{
  if(p.raceOrbId!=='roulette')return nativeTactical(c,p,x,y,z,t,rect)
  c.save();c.translate(x,y);c.scale(z,z)
  absorber(c,p,t,z,x,rect,ORB_RACERS.roulette.color)
  c.restore()
 }
 const nativeUnit=r.drawRaceOrbUnit.bind(r)
 r.drawRaceOrbUnit=(c,d,x,y,z,p,t)=>{
  if(!suns[d.id]||!p||p.raceOrbId!==d.id)return nativeUnit(c,d,x,y,z,p,t)
  c.save();c.translate(x,y);c.scale(z,z);solar(c,p,t);c.restore()
 }
 const nativeOrb=r.drawRaceOrb.bind(r)
 r.drawRaceOrb=(c,p,d,x,y,z,t,rect)=>{
  if(!['whirlwind','orbital'].includes(p.raceOrbId)||p.raceFinishExploded||p.raceCageActive||p.raceDestroyedByHydrogenBomb||p.raceDestroyedByTsarBomb||p.raceDestroyedByAllInOne)return nativeOrb(c,p,d,x,y,z,t,rect)
  c.save();c.beginPath();c.rect(rect.x,rect.y,rect.width,rect.height*(.25+.1425*p.raceLayerIndex));c.clip();c.translate(x,y);c.scale(z,z);satellites(c,p,t,rect,z,d.color);c.restore()
 }
 r.drawRaceTrifectaShockwave=(c,p,x,y,z,t)=>{
  const progress=clamp(1-(p.raceTrifectaShockwaveUntil-t)/.9)
  c.save();c.translate(x,y);c.scale(z,z)
  for(let i=0;i<3;i++){
   c.rotate(tau/3);const a=clamp((progress-i*.055)*1.35)
   c.globalAlpha=(1-a)**2;c.beginPath();c.arc(0,0,1.09+5*a,-.9,.9)
   c.strokeStyle='#f58600';c.lineWidth=.29*(1-a);c.stroke()
  }
  c.restore()
 }
 const nativeBounce=r.drawRaceBounceEffects.bind(r)
 r.drawRaceBounceEffects=(c,p,d,rect,z,...args)=>{
  const events=p.raceBounceEffects||[]
  const special=events.filter(e=>e.finishExplosion||e.explosion||e.critical||e.layerBroken||e.scissorSplit)
  if(special.length){
   c.save()
   if(['meteor','reactor','time-bomb','antimatter-bomb'].includes(p.raceOrbId)&&!p.raceFinishExploded){
    c.beginPath();c.rect(rect.x,rect.y,rect.width,rect.height*(.25+.1425*p.raceLayerIndex));c.clip()
   }
   nativeBounce(c,{...p,raceBounceEffects:special},d,rect,z,...args)
   c.restore()
  }
  for(const e of events.slice(-4)){
   if(special.includes(e)||e.age>.16||e.purpleSunImpact||e.laserImpact)continue
   const a=e.age/.16
   const x=rect.x+rect.width*e.x,y=rect.y+rect.height*e.y
   const floor=rect.y+(.25+.1425*p.raceLayerIndex)*rect.height
   if(Math.abs(y-floor)>z*1.35)continue
   c.save();c.translate(x,floor);c.scale(z,z);c.globalAlpha=(1-a)*.86
   for(const s of [-1,1])line(c,d.color,.125,s*(.45+1.12*a),-.08-a*.42,s*(1.02+1.1*a),-.39-a*.53)
   c.restore()
  }
 }
}

// Retain a few fragments of the vanished rule for eleven frames at 60 fps.
export function fracture(c,view,p,t,x,y,w,h,col){
 const level=p.raceLayerIndex
 if(view.level!=null&&level>view.level)view.break={at:t,line:view.level,origin:p.raceX}
 view.level=level
 const b=view.break
 if(!b)return
 const f=(t-b.at)/.19
 if(f<0||f>=1)return
 c.save();c.translate(x+w*b.origin,y+h*(.25+.1425*b.line))
 c.globalAlpha=(1-f)**1.5
 for(const side of [-1,1])for(let j=0;j<4;j++){
  c.save();c.scale(side,1)
  c.translate(28+34*j+(62+j*11)*f,(-58-(j%3)*29)*f+110*f*f)
  c.rotate(f*(j%2?3:-2));c.fillStyle=j%2?ink:col
  c.beginPath();c.moveTo(-15,-4);c.lineTo(16,-4);c.lineTo(9,5);c.lineTo(-8,6);c.closePath();c.fill()
  c.restore()
 }
 c.restore()
}

import {draftmasterSwordPose} from './legacy/social-renderer.js'
function tools(r){
 function local(c,x,y,z){c.save();c.translate(x,y);c.scale(z,z);c.lineJoin='round';c.lineCap='round'}
 r.drawRaceTreeOrb=(c,p,x,y,z,t)=>{
  local(c,x,y,z);body(c,'#2ca75b')
  c.rotate(.13*Math.sin(t*3))
  line(c,'#113b20',.14,0,.63,0,-.15)
  for(let i of [-1,1]){
   c.save();c.scale(i,1);c.translate(0,i*.14)
   c.beginPath();c.moveTo(0,.18);c.quadraticCurveTo(-.07,-.39,.64,-.45);c.quadraticCurveTo(.64,.17,0,.18);c.fillStyle=i<0?'#e2ffb4':'#143e27';c.fill();c.restore()
  }
  c.restore()
 }
 r.drawRaceMinerOrb=(c,p,x,y,z,rect,t)=>{
  local(c,x,y,z);const drill=p.raceMinerState==='drill'&&!p.raceMinerFallThrough
  body(c,'#985327')
  c.save();c.translate(0,drill?.065*Math.sin(54*t):0)
  c.beginPath();c.arc(0,-.28,.87,Math.PI,tau);c.closePath()
  c.fillStyle='#ffbc1b';c.fill();c.strokeStyle=ink;c.lineWidth=.09;c.stroke()
  line(c,ink,.22,-1,-.28,1,-.28);line(c,'#ffce2e',.1,-1,-.28,1,-.28);disc(c,0,-.72,.25,drill?'#fff':'#ffe899',.08)
  c.restore()
  c.translate(.95,.15);c.rotate(drill?0:-.33)
  line(c,ink,.18,0,-.24,0,.76+(drill?.14*Math.sin(t*72):0))
  line(c,'#596274',.4,0,-.12,0,.34);line(c,ink,.12,-.35,-.19,.35,-.19)
  c.restore()
 }
 r.drawRaceHackerOrb=(c,p,x,y,z,rect,t)=>{
  const typing=p.raceHackerPhase==='typing'
  local(c,x,y,z);body(c,'#112823')
  const green='#71ff8e'
  line(c,green,.14,-.55,-.31,-.19,0,-.55,.31)
  if(!typing||Math.floor(t*9)%2)line(c,green,.14,.04,.31,.49,.31)
  c.restore()
  for(const child of [...p.raceHackerSpawnedOrbs||[],...p.raceRealitySpawns||[]])r.drawRaceHackerChildOrb(c,child,z,rect,t)
  r.drawRaceHackerHydrogenCallout(c,p,x,y,z)
 }
 r.drawRaceDraftmasterCharacter=(c,p,x,y,z)=>{local(c,x,y,z);body(c,'#315cd2');c.restore()}
 r.drawRaceDraftmasterOrbMask=()=>{}
 r.drawRaceDraftmasterWeapons=(c,p,x,y,z,t)=>{
  local(c,x,y,z);c.translate(.9,.23);c.rotate(draftmasterSwordPose(p,t).angle-.785)
  const length=1.58+Math.min(2,p.raceDraftDamageLevel||0)*.24
  line(c,ink,.21,-.34,0,.5,0)
  c.beginPath();c.moveTo(.24,-.19);c.lineTo(length,-.19);c.lineTo(length+.35,0);c.lineTo(length,.19);c.lineTo(.24,.19);c.closePath()
  c.fillStyle='#b4d9ff';c.fill();c.strokeStyle=ink;c.lineWidth=.09;c.stroke()
  line(c,white,.084,.34,-.073,length,-.073)
  line(c,ink,.23,.22,-.36,.22,.36);line(c,'#ffc42e',.12,.22,-.36,.22,.36)
  c.restore()
 }
 r.drawRaceSniperWeapon=(c,p,x,y,z)=>{
  if(p.raceOrbId!=='sniper')return
  local(c,x,y,z);c.rotate(p.raceSniperGunAngle??Math.PI/2)
  line(c,ink,.18,.69,0,2.83,0);line(c,ink,.43,.8,0,1.68,0)
  line(c,'#71846b',.2,.82,0,1.64,0);line(c,ink,.17,1,-.35,1.58,-.35);line(c,ink,.31,2.66,0,2.81,0)
  c.restore()
 }
}
