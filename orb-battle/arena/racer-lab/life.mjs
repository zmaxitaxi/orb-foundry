// Local state only. All accents share the compact board's clear-space clip.
import {raceCommanderDronePosition} from './legacy/simulation.js'
const ids=new Set('duplicator twins bouncer commander scissor parasite vampire poison tree rain architect artists trifecta jackpot'.split(' '))
const tau=2*Math.PI,unit=n=>Math.min(1,Math.max(0,n)),{sin,cos}=Math
const drawings=[
 [[0,0],[-.55,-.2],[-.42,-.56],[0,0],[.43,-.56],[.55,-.2],[0,0],[0,.66]],
 [[.13,-.62],[-.46,.04],[.12,.02],[-.16,.64],[.49,-.14],[-.1,-.08]],
 [[0,0],[-.55,-.47],[-.54,.28],[0,0],[.55,-.47],[.54,.28],[0,0],[0,.62]],
 [[-.6,-.52],[-.21,-.26],[.21,-.26],[.6,-.52],[.42,.31],[0,.56],[-.42,.31],[-.6,-.52]]
]
export function life(c,p,d,x,y,z,t,b,e){
 const id=p.raceOrbId
 if(!ids.has(id)||!z||p.raceLayerIndex>=4||p.raceCageActive)return
 const X=u=>b.x+u*b.width,Y=v=>b.y+v*b.height
 const floor=Y(.25+.1425*p.raceLayerIndex),age=e?t-e.time:99
 c.save();c.beginPath();c.rect(b.x+4,b.y+4,b.width-8,floor-b.y-5);c.clip()
 c.lineCap=c.lineJoin='round'
 function line(col,w,...v){c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function oval(col,a,h,r,s=r,rot=0){c.beginPath();c.ellipse(a,h,r,s,rot,0,tau);c.fillStyle=col;c.fill()}
 switch(id){
 case 'duplicator':{
  // The split can come from any existing copy. Use the contact position.
  if(e?.type!=='race-duplicate'||age>=.23)break
  const q=p.raceDuplicateOrbs?.at(-1),hit=p.raceBounceEffects?.find(v=>Math.abs(v.age-age)<.022)
  if(!q||!hit)break
  const dx=X(q.raceX)-X(hit.x),dy=Y(q.raceY)-Y(hit.y)+z,L=Math.hypot(dx,dy)
  if(L<z*1.1||L>z*5)break
  c.translate(X(q.raceX),Y(q.raceY));c.rotate(Math.atan2(-dy,-dx))
  c.globalAlpha=unit(1-age/.23)
  for(const s of [-1,1]){
   c.beginPath();c.moveTo(.74*z,s*.57*z)
   c.quadraticCurveTo(L*.5,-s*.28*z,L-.74*z,s*.57*z)
   c.lineTo(L-.74*z,0);c.lineTo(.74*z,0);c.fillStyle=d.color;c.fill()
  }
  break}
 case 'twins':{
  if(!p.raceTwinHealing)break
  const u=unit(1-(p.raceTwinHealingUntil-t)/10)
  c.beginPath();c.arc(x,y,z*1.15,-tau/4,tau*(.75-u));c.lineWidth=5;c.strokeStyle='#27c878';c.stroke()
  const f=(t*1.9)%1,H=y-z*(.94+.88*f)
  c.globalAlpha=sin(f*Math.PI)
  line('#0e9951',5,x-7,H,x+7,H);line('#0e9951',5,x,H-7,x,H+7)
  break}
 case 'bouncer':{
  const u=unit(1-(p.raceBouncerNextSpawnAt-t)/.28)
  if(!u)break
  const r=z*.34*u
  oval('#76114a',x,y-z*.85,r+2,r*(.7+.34*u)+2)
  oval('#ff9dd8',x,y-z*.85,r,r*(.7+.34*u))
  break}
 case 'commander':{
  for(const [i,cd] of [p.raceCommanderBombCooldown,p.raceCommanderMissileCooldown].entries()){
   if(cd>.32)continue
   const q=raceCommanderDronePosition(p,i,t),a=X(q.x),h=Y(q.y<.25?q.y:.25+.75*(q.y-.25))
   const u=unit(1-cd/.32)
   for(let j=0;j<3;j++){
    const f=Math.max(0,u-j*.08)
    if(f)oval('#0072eb',x+(a-x)*f,y+(h-y)*f,5-j)
   }
   oval('#a5ffff',a,h,4+6*u)
  }break}
 case 'scissor':{
  for(const q of p.raceScissorSplitEffects||[]){
   const u=unit(q.age/q.lifetime)
   if(u>.58||q.layerIndex!==p.raceLayerIndex)continue
   const len=z*1.85*(1-u/.58),a=X(q.x)
   line('#365374',8,a-len,floor-len,a,floor)
   line('#affcff',4,a-len,floor-len,a,floor)
  }break}
 case 'parasite':{
  const u=unit(1-(p.raceParasiteNextSpawnAt-t)/.44)
  if(u){
   const a=x+z*.73,h=y+z*.52
   oval('#302412',a,h,z*.41*u);oval('#bded4e',a,h,z*.31*u)
   oval('#34271b',a,h,z*.12*u)
  }
  for(const q of p.raceParasites||[]){
   if(q.attached)continue
   const a=X(q.x),h=Y(q.y)
   for(const s of [-1,1])line('#64532e',3,a+s*6,h,a+s*12,h-5,a+s*16,h+5*sin(t*31+s))
  }break}
 case 'vampire':{
  const power=unit(p.raceVampireStealPercent/.32)
  if(!power)break
  for(const s of [-1,1]){
   oval('#ff3329',x+s*z*.28,y-z*.18,z*(.07+.08*power))
   oval('#fff7aa',x+s*z*.28,y-z*.18,z*.065*power)
   if(power<.42||e?.type!=='race-vampire-steal'||age>.45)continue
   const f=sin(unit(age/.45)*Math.PI)*power
   if(f<=.01)continue
   c.save();c.translate(x+s*z*.87,y);c.scale(s*z*f,z*f);c.rotate(-.3*sin(f*Math.PI))
   c.beginPath();c.moveTo(0,-.28);c.quadraticCurveTo(.58,-1.35,1.7,-.88)
   c.quadraticCurveTo(1.05,-.54,1.29,-.04);c.quadraticCurveTo(.7,-.19,.66,.33)
   c.quadraticCurveTo(.27,.04,0,.38);c.closePath()
   c.fillStyle='#651337';c.fill();c.strokeStyle='#230d24';c.lineWidth=.09;c.stroke()
   line('#f13e4c',.065,0,0,.67,-.69,1.22,-.19);c.restore()
  }break}
 case 'tree':{
  if(p.raceTreeRootsActive){
   const n=Math.min(6,p.raceTreeRootSequence+2)
   const u=unit((t-p.raceTreeRootsUntil+5)*2)
   for(let j=1;j<=n;j++)for(const s of [-1,1]){
    const k=x+s*j*z*.75*u
    line('#73441f',5,x,floor-3,k,floor-6,k+s*16,floor-17)
    oval('#4aa429',k+s*16,floor-17,10*u,5*u,-s*.6)
   }
  }else if(p.raceTreeRootsFadeUntil>t){
   const u=unit(2-p.raceTreeRootsFadeUntil+t)
   c.globalAlpha=1-u
   for(let j=0;j<10;j++)oval('#56ac2b',x+cos(j*2.4)*u*168,y-99*sin(Math.PI*u)+j*7*u,10,4,j+8*u)
  }break}
 case 'rain':{
  if(!p.raceRainActive)break
  const power=unit((p.raceRainUseCount-1)/3+p.raceRainElapsed*.1)
  c.globalAlpha=power*.73
  for(let j=0;j<12;j++){
   const a=X((j*.618+.1)%1),h=b.y+((j*.33+t*1.7)%1)*(floor-b.y)
   if(Math.hypot(a-x,h-y)>z+20)line('#2462ad',3,a,h,a-6,h+21)
  }break}
 case 'poison':{
  if(!p.racePoisonActiveTicks||p.racePoisonLayerIndex!==p.raceLayerIndex)break
  const u=unit(p.racePoisonActiveTicks/14)
  for(let j=-4;j<=4;j++){
   const a=X(.5+j*(.045+.055*u)),h=4+4*sin(t*7+j)
   oval('#9330d3',a,floor,26+u*16,h+2)
   if(h>6)oval('#efaeff',a,floor-h+1,7,2)
  }break}
 case 'architect':{
  if(!p.raceArchitectPendingType)break
  const u=unit((t-p.raceArchitectBuildStartedAt)/(p.raceArchitectBuildUntil-p.raceArchitectBuildStartedAt))
  for(let i=0;i<8;i++)if(i<8*u){
   const a=tau*i/8
   c.beginPath();c.arc(x,y,z*1.22,a,a+.62);c.lineWidth=6;c.strokeStyle='#bf7200';c.stroke()
  }break}
 case 'artists':{
  const q=p.raceArtistActivePainting
  if(!q||!drawings[q.index])break
  const path=drawings[q.index],u=q.progress*(path.length-1)
  c.translate(X(q.x),floor-z);c.scale(z,z)
  for(let i=0;i<u&&i<path.length-1;i++){
   const [a,h]=path[i],[A,H]=path[i+1],f=unit(u-i)
   line(['#e33978','#1883cf','#a451cc','#c62921'][q.index],.14,a,h,a+(A-a)*f,h+(H-h)*f)
  }break}
 case 'trifecta':{
  const n=p.raceTrifectaShockwaveUntil>t?3:p.raceTrifectaLayerHits%3
  for(let i=0;i<n;i++){
   const a=tau*(i/3-.25),A=x+cos(a)*z*1.16,H=y+sin(a)*z*1.16
   oval('#b94b00',A,H,7);oval('#fff693',A,H,4)
  }break}
 case 'jackpot':{
  if(p.raceJackpotTier!=='jackpot'||p.raceJackpotPendingSlots)break
  const u=(t-p.raceJackpotSpinUntil)/1.15
  if(u<0||u>1)break
  for(let j=0;j<20;j++){
   const v=unit(u*1.36-(j*.271)%1*.36)
   const a=X((j*.618)%1),h=b.y+v*v*(floor-b.y)
   if(!v||Math.hypot(a-x,h-y)<z*1.36)continue
   const w=2+8*Math.abs(cos(j+v*11))
   oval('#a66600',a,h,w+2,14);oval('#ffd844',a,h,w,12);oval('#fffbd2',a-w*.25,h-4,w*.25,5)
  }break}
 }
 c.restore()
}
