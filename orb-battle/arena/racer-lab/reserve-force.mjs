// All timings are sourced from the running race. This layer owns no gameplay state.
import {getRaceLaserRay,RACE_RGB_COLORS} from './legacy/simulation.js'
import {ORB_RACERS} from './legacy/orb-race.js'
export const notes={
 professor:'A spinning chalk arc snaps to the color of the selected math form.',
 gravitator:'Violet lift lines tighten as the attached wall rises.',
 lazer:'The rotating emitter heats up and throws sparks where its live ray strikes a wall.',
 'ying-yang':'The active half leaves a slipstream in speed mode or sends a shock across the floor in damage mode.',
 'hydrogen-bomb':'Heat gathers along the edges of the chamber as the fuse burns down.',
 'reality-bomb':'New summons step through a diamond portal and the chamber folds in on every shift.',
 'tsar-bomb':'Reactor vents charge between pulses and open on discharge.',
 'all-in-one':'Three colors converge at the instant the combined abilities activate.',
 lag:'Glitch pulses break the active surface into staggered bands while it takes ticking damage.',
 rgb:'Speed streaks, expanding rings and impact sparks follow the active color bonuses.',
 roulette:'The absorbed color surges out of the core as each new power locks in.',
 'phase-three-sun':'Golden coronal loops grow with laser power and mark each live ray contact.',
 countdown:'Ten fuse segments go dark one bounce at a time, then burst on the final hit.',
 copycat:'Mirrored silhouettes converge in the color of the chosen form.',
 pancake:'Hot syrup and butter steam rises higher as the grounded stack grows.',
 hacker:'Brackets compile around the typing orb and expand in the color of the hack result.'
}
const tau=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v)),{sin,cos}=Math
function segment(c,col,w,...pts){
 c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function arc(c,col,w,x,y,r,a=0,length=tau){
 c.beginPath();c.arc(x,y,r,a,a+length);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function floorY(p,b){return b.y+b.height*(.25+.1425*p.raceLayerIndex+(p.raceGravitatorLayerPullOffsets?.[p.raceLayerIndex]||0))}
export function installForce(r){
 // The old flash was an opaque, full-frame white rectangle. Draw a shock
 // front over the cleared play space only, preserving the finish flags.
 r.drawRaceHydrogenExplosionFlash=(c,sim)=>{
  const bomb=sim.fighters.find(q=>q.raceHydrogenExploded||q.raceTsarBombExploded||q.raceAllInOneHydrogenExploded)
  if(!bomb)return
  const elapsed=sim.raceHydrogenBombExploded?sim.raceHydrogenBombExplosionElapsed:sim.raceTsarBombExploded?sim.raceTsarBombExplosionElapsed:bomb.raceAllInOneHydrogenExplosionElapsed
  if(!(elapsed>=0&&elapsed<1.25))return
  const f=elapsed/1.25
  for(const [i,q] of sim.fighters.slice(0,2).entries()){
   const y=182+886*i,h=670*(.25+.1425*Math.min(4,q.raceLayerIndex))
   c.save();c.beginPath();c.rect(144,y+5,792,h-7);c.clip()
   const x=144+792*bomb.raceX,cy=y+h*.44,r=40+920*f
   const g=c.createRadialGradient(x,cy,0,x,cy,r)
   g.addColorStop(0,'#fff6ab');g.addColorStop(.72,'#ff8a22');g.addColorStop(1,'#ff491800')
   c.globalAlpha=.9*(1-f);c.fillStyle=g;c.fillRect(144,y,792,h)
   arc(c,'#ff7313',9,x,cy,r*.9)
   arc(c,'#ffc44d',4,x,cy,r*.96)
   c.restore()
  }
 }
 // A fully lifted wall uses a tiny chamber in game coordinates. Reproject
 // both the moving wall and its orb between the same two visible surfaces.
 const board=r.drawRaceBoard.bind(r)
 r.drawRaceBoard=(c,m,team,b,...args)=>{
  const p=team.members?.[0],i=p?.raceLayerIndex
  if(p?.raceOrbId!=='gravitator'||!Number.isFinite(p.raceSourceY)||i>=4||!p.raceGravitatorLayerPullOffsets?.[i])return board(c,m,team,b,...args)
  const radius=.045*(p.raceOrbScale||1),rr=radius*b.width/b.height
  const live=.25+.19*i+p.raceGravitatorLayerPullOffsets[i],rest=.25+.1425*i
  const project=v=>v<.25-radius?rr+(.25-2*rr)*(v-radius)/(.25-2*radius):.25-rr+(v-.25+radius)*.75
  const floor=Math.max(2.5*rr,project(live-radius)+rr)
  const offsets=[...p.raceGravitatorLayerPullOffsets]
  offsets[i]=floor-rest
  const raceY=rr+clamp((p.raceSourceY-radius)/Math.max(.001,live-2*radius))*(floor-2*rr)
  const mapped={...p,raceY,raceGravitatorLayerPullOffsets:offsets}
  return board(c,m,{...team,members:[mapped,...team.members.slice(1)]},b,...args)
 }
 // Some inherited effects are drawn in world coordinates. Clip those
 // layers to the current playable space instead of covering the HP values.
 const expansion=r.drawRaceExpansionEffects.bind(r),orb=r.drawRaceOrb.bind(r)
 function clip(c,p,b,pad=0){
  c.save();c.beginPath();c.rect(b.x,b.y,b.width,Math.max(0,floorY(p,b)-b.y+pad));c.clip()
 }
 r.drawRaceExpansionEffects=(c,p,d,b,z,t)=>{
  if(!['all-in-one','pancake','tsar-bomb','roulette','copycat'].includes(p.raceOrbId)||p.raceLayerIndex>=4)return expansion(c,p,d,b,z,t)
  clip(c,p,b,p.raceOrbId==='pancake'?3:0)
  if(p.raceOrbId==='pancake'){
   const patch=(q,color)=>{
    const x=b.x+b.width*q.x,y=floorY(p,b)
    c.save();c.globalAlpha=clamp(q.opacity??1)
    c.beginPath();c.ellipse(x,y,z*1.32,z*.23,0,0,tau);c.fillStyle=color;c.fill()
    segment(c,'#fff4a7',3,x-z*.62,y-z*.12,x+z*.12,y-z*.12)
    c.restore()
   }
   for(const q of p.racePancakePatches||[])patch(q,'#a85316')
   for(const q of p.racePancakeButterPatches||[])patch(q,'#fabe21')
   p={...p,racePancakePatches:[],racePancakeButterPatches:[]}
  }
  expansion(c,p,d,b,z,t);c.restore()
 }
 r.drawRaceOrb=(c,p,d,x,y,z,t,b)=>{
  if(!['all-in-one','roulette','copycat','hacker','gravitator'].includes(p.raceOrbId)||p.raceLayerIndex>=4)return orb(c,p,d,x,y,z,t,b)
  clip(c,p,b);orb(c,p,d,x,y,z,t,b);c.restore()
 }
 const native=r.drawRaceLaser.bind(r)
 r.drawRaceLaser=(c,m,p,b,z)=>{
  if(p.raceOrbId!=='lazer')return native(c,m,p,b,z)
  if(p.raceReadyToFinish||p.raceLayerIndex>=4)return
  const ray=getRaceLaserRay(m,{...p,raceY:p.raceSourceY??p.raceY})
  const x=b.x+p.raceX*b.width,y=b.y+p.raceY*b.height,base=floorY(p,b)
  const X=b.x+ray.endX*b.width,Y=b.y+b.height*(ray.endY<=.25?ray.endY:.25+.75*(ray.endY-.25))
  const heat=clamp(p.raceLaserIntervalLevel/24)
  c.save();c.beginPath();c.rect(b.x,b.y,b.width,base-b.y);c.clip()
  segment(c,'#880e1f',10+heat*6,x,y,X,Y)
  segment(c,'#ff3615',7+heat*5,x,y,X,Y)
  segment(c,'#fff9ac',2+heat*3,x,y,X,Y)
  if(ray.hitsNumberLine){
   for(let i=0;i<5;i++){
    const u=(m.time*6+i*.23)%1,a=Math.PI*(.1+i*.2)
    c.globalAlpha=1-u
    segment(c,'#ff6821',5,X+cos(a)*u*z,Y-sin(a)*u*z,X+cos(a)*(u+.3)*z,Y-sin(a)*(u+.3)*z)
   }
  }
  c.restore()
 }
}
export function force(c,p,d,x,y,z,t,b,e){
 const id=p.raceOrbId
 if(!Object.hasOwn(notes,id)||!z||p.raceLayerIndex>=4||p.raceCageActive)return
 const floor=floorY(p,b),age=e?t-e.time:100
 c.save();c.lineJoin=c.lineCap='round';c.beginPath();c.rect(b.x+4,b.y+4,b.width-8,Math.max(0,floor-b.y-6));c.clip()
 function shock(k,col,extent=1){
  if(k<0||k>=1)return
  c.save();c.globalAlpha=(1-k)**2;arc(c,col,5,x,y,z*(1.04+k*extent));c.restore()
 }
 function mode(speed,hit,size){
  if(speed){
   c.save();c.translate(x,y);c.rotate(Math.atan2(p.raceVy*b.height,p.raceVx*b.width))
   for(const j of [-1,1])segment(c,'#009aaf',4,-z*.85,j*z*.53,-z*(1.6+speed*.28),j*z*.53)
   c.restore()
  }
  if(hit&&e?.surface==='number-line'&&!e.layerBroken&&age<.24){
   const u=age/.24
   c.save();c.globalAlpha=1-u
   for(const j of [-1,1])segment(c,'#e02832',5,x+j*z*.68,floor-6,x+j*z*(1+u*hit*.64),floor-8-u*17)
   c.restore()
  }
  if(size&&e?.surface==='number-line')shock(age/.29,'#1368fa',size*.18)
 }
 switch(id){
 case 'professor':{
  const rolling=p.raceProfessorRouletteUntil>t
  const color=ORB_RACERS[rolling?p.raceProfessorRouletteVisualOrbId:p.raceProfessorActiveOrbId]?.color
  if(rolling)for(let i=0;i<3;i++)arc(c,color||'#493762',5,x,y,z*1.28,t*9+i*tau/3,1.14)
  else if(p.raceProfessorSpinCount)shock((t-p.raceProfessorActiveUntil+5)/.48,color||'#493762')
  break}
 case 'gravitator':{
  if(!p.raceGravitatorAttached)break
  const f=clamp(p.raceGravitatorLayerPullProgress)
  for(const j of [-1,1]){
   const X=x+j*z*(2.15-f*.68)
   segment(c,'#6a2cd281',4,X,floor,X,y+z*.4,x+j*z*.97,y)
   const Y=floor-(floor-y-z*.5)*((t*(1+f))%1)
   segment(c,'#5223ba',5,X-7,Y,X,Y-7,X+7,Y)
  }break}
 case 'ying-yang':{
  const speed=p.raceYingYangMode==='speed'
  mode(speed?3:0,speed?0:3,0)
  if(p.raceYingYangModeIndex)shock((t-p.raceYingYangNextSwitchAt+5)/.42,speed?'#078a96':'#cb2b49')
  break}
 case 'rgb':{
  if(p.raceRgbRouletteUntil>t)break
  const v=RACE_RGB_COLORS[p.raceRgbColorIndex]
  mode(v.speed,v.damage,v.size)
  break}
 case 'hydrogen-bomb':{
  const f=clamp(p.raceHydrogenCountdownProgress/100)
  if(!f||p.raceHydrogenExploded)break
  c.globalAlpha=f*f*.9
  for(const side of [0,1]){
   const X=b.x+b.width*side,w=(side?-1:1)*(22+f*76+8*sin(12*t))
   const g=c.createLinearGradient(X,0,X+w,0)
   g.addColorStop(0,'#ff4600');g.addColorStop(1,'#ffaf0000')
   c.fillStyle=g;c.fillRect(X,b.y,w,floor-b.y)
  }break}
 case 'reality-bomb':{
  for(const q of p.raceRealitySpawns||[]){
   const f=q.raceSpawnProgress
   if(!(f>=0&&f<1))continue
   const X=b.x+b.width*q.raceX,Y=b.y+b.height*q.raceY,r=z*(1.6-f*.6)
   c.globalAlpha=1-f
   for(const j of [-1,1])segment(c,j<0?'#6642df':'#fa315f',5,X,Y-r,X+j*r,Y,X,Y+r)
  }
  const f=(t-p.raceRealityNextShiftAt+10)/.64
  if(p.raceRealityShiftCount&&f>=0&&f<1){
   c.globalAlpha=(1-f)**2
   for(const j of [-1,1]){
    const X=b.x+b.width*(.5+j*.49*(1-f))
    segment(c,j<0?'#6544da':'#fb3266',8,X,b.y,X-34*j,(b.y+floor)/2,X,floor)
   }
  }break}
 case 'tsar-bomb':{
  const f=clamp(1-(p.raceTsarBombReactorNextAt-t)/8)
  for(let j=0;j<6;j++)arc(c,'#e84412',6,x,y,z*1.19,j*tau/6,.1+.72*f)
  if(p.raceTsarBombReactorUses)shock((t-p.raceTsarBombReactorNextAt+8)/.5,'#ff9126',4)
  break}
 case 'all-in-one':{
  if(!p.raceAllInOneActive)break
  const f=clamp((t-p.raceAllInOneLastActivationAt)/.62)
  for(let j=0;j<3&&f<1;j++){
   const a=j*tau/3+t*3,r=z*(1.16+4*(1-f)**2)
   arc(c,['#12b6ff','#f51a62','#ffba06'][j],7,x,y,r,a,1.09)
  }break}
 case 'lag':{
  if(!p.raceLagGlitchActive)break
  const pulse=clamp(1-(p.raceLagNextTickAt-t)/Math.max(.01,p.raceLagGlitchTickInterval))
  for(let i=0;i<5;i++){
   const X=x+z*(i-2)*.91,Y=floor-4-12*pulse*((i+Math.floor(t*12))%3)
   segment(c,i%2?'#09a5a3':'#ef1369',5,X-z*.4,Y,X+z*.4,Y)
  }break}
 case 'roulette':{
  const source=p.raceRouletteAbsorbedOrbHistory?.at(-1)
  if(source)shock((t-p.raceRouletteAbsorbingUntil)/.5,ORB_RACERS[source]?.color||'#fb176d',2.5)
  break}
 case 'phase-three-sun':{
  if(!p.racePhaseThreeSunActive)break
  const heat=clamp(p.racePhaseThreeSunPowerLevel/4)
  for(let j=0;j<4;j++){
   const a=t*2+j*tau/4
   arc(c,'#ffce33',4+heat*3,x,y,z*(1.3+heat*.26),a,.72)
  }
  for(const q of p.racePhaseThreeSunLasers||[])if(q.hitLayer){
   const X=b.x+q.endX*b.width
   segment(c,'#fff3a8',6,X-17,floor-6,X+17,floor-6)
  }
  break}
 case 'countdown':{
  const n=p.raceCountdown
  for(let i=0;i<n;i++)arc(c,n<4?'#e9111b':'#e98016',5,x,y,z*1.19,i*tau/10-tau/4,.44)
  if(e?.type==='race-countdown-blast')shock(age/.42,'#ff431c',4)
  break}
 case 'copycat':{
  const left=p.raceCopycatRouletteUntil-t
  if(left<=0||left>1)break
  const col=ORB_RACERS[p.raceCopycatVisualOrbId]?.color||'#892ddf'
  c.globalAlpha=.78*sin(Math.PI*left)
  for(const j of [-1,1])arc(c,col,7,x+j*z*left*2.5,y,z)
  break}
 case 'pancake':{
  if(p.racePancakeHeldUntil<=t)break
  const scale=Math.min(5,p.racePancakeStackCount)
  for(let j=-1;j<=1;j++){
   const u=(t*1.8+j*.31+1)%1,X=x+j*z*.56,Y=y-z*(.74+scale*.15+u*(.5+scale*.19))
   c.globalAlpha=sin(u*Math.PI)*.65
   segment(c,p.racePancakeLandingPatch==='syrup'?'#b95a11':'#dda128',4,X,Y,X+5,Y-9,X-2,Y-18)
  }break}
 case 'hacker':{
  const active=p.raceHackerPhase==='typing',u=active?.6+.16*sin(11*t):clamp((p.raceHackerCalloutUntil-t)/1.8)
  if(!u)break
  const r=z*(1.13+(1-u)*.91)
  c.globalAlpha=u
  for(const i of [-1,1])for(const j of [-1,1])segment(c,active?'#0a944f':p.raceHackerOutcomeColor,5,x+i*r,y+j*r*.55,x+i*r,y+j*r,x+i*r*.55,y+j*r)
  break}
 }
 c.restore()
}
