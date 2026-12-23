// Visual-only. Position every impact from simulation state, using the compact
// four-wall projection. All added ornament stops above the current HP label.
import {groups} from './lineup.mjs'
const field=new Set((groups.Power+' '+groups.Arena).split(' '))
const tau=Math.PI*2,cos=Math.cos,sin=Math.sin,unit=n=>Math.max(0,Math.min(n,1))
function stroke(c,col,w,...pts){
 c.beginPath()
 for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function dot(c,col,x,y,r){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function arc(c,col,x,y,r,a,b,w){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
}
export function spectacle(c,p,d,x,y,z,t,b,e){
 const id=p.raceOrbId,weather=p.raceWeatherSource
 if((!field.has(id)&&!weather?.raceRainDrops?.length&&!p.raceTimeBombFreezeActive)||p.raceLayerIndex>=4||!(z>0))return
 const floor=b.y+b.height*(.25+.1425*p.raceLayerIndex),w=b.width
 const px=v=>b.x+w*v,py=v=>b.y+b.height*(v<.25?v:.25+(v-.25)*.75)
 c.save();c.beginPath();c.rect(b.x+4,b.y+4,w-8,floor-b.y-5);c.clip()
 c.lineCap='round';c.lineJoin='round'
 // Rain damages the opponent. Brief blue impacts on the receiving wall.
 for(const q of weather?.raceRainDrops||[]){
  if(!q.applied||q.age>.22||Math.abs(py(q.y)-floor)>2)continue
  const u=q.age/.22,X=px(q.x)
  c.globalAlpha=1-u
  stroke(c,'#328dd7',5,X-4,floor-28*(1-u),X,floor-3)
  for(const side of [-1,1])dot(c,'#2486cc',X+side*20*u,floor-16*sin(u*Math.PI),3)
 }
 c.globalAlpha=1
 if(p.raceTimeBombFreezeActive){
  for(let i=0;i<6;i++){
   const a=i*tau/6
   arc(c,'#2c88ba',x,y,z*1.18,a,a+.88,6)
   arc(c,'#acfaff',x,y,z*1.18,a,a+.74,3)
  }
 }
 switch(id){
 case 'poison':{
  if(!p.racePoisonActiveTicks||p.racePoisonLayerIndex!==p.raceLayerIndex)break
  const u=unit(1-(p.racePoisonTickAt-t)/p.racePoisonTickInterval)
  const X=px(.5),span=w*(.22+.24*unit(p.racePoisonActiveTicks/10))
  const g=c.createLinearGradient(0,floor-17,0,floor)
  g.addColorStop(0,'#9433f500');g.addColorStop(1,'#9a31e4')
  c.fillStyle=g;c.fillRect(X-span,floor-12,span*2,12)
  for(let i=-2;i<=2;i++){
   const f=(u+i*.09+1)%1
   c.globalAlpha=1-f;arc(c,'#9a31e4',X+i*span*.37,floor-28*f,3+5*f,0,tau,3)
  }
  break}
 case 'tree':{
  if(p.raceTreeRootsActive||!p.raceTreeCharge)break
  // Each bounce sprouts another leaf before the full root network opens.
  for(let i=0;i<p.raceTreeCharge;i++){
   const a=-2.55+i*.5
   c.beginPath();c.ellipse(x+cos(a)*z*1.14,y+sin(a)*z*1.14,9,4,a,0,tau);c.fillStyle='#48ac42';c.fill()
  }break}
 case 'rain':{
  if(!p.raceRainActive)break
  const u=(p.raceRainElapsed*1.5)%1
  for(let j=-1;j<=1;j++){
   const h=(u+.27*j+1)%1
   stroke(c,'#d8fbff',5,x+j*12,y-12+h*18,x+j*12-3,y-2+h*18)
  }break}
 case 'architect':{
  for(const q of p.raceArchitectStructures||[]){
   const dt=t-(q.expiresAt-12),hit=q.lastHitAt>=0?t-q.lastHitAt:99,X=px(q.x),Y=py(q.y)
   if(dt<.35){
    const f=unit(dt/.35)
    c.globalAlpha=1-f
    for(let j=0;j<6;j++){
     const v=(j+f)/6
     dot(c,'#b77308',x+(X-x)*v,y+(Y-y)*v,4)
    }
   }
   if(hit<.27||dt<.35){
    const u=unit(Math.min(dt/.35,hit/.27))
    c.globalAlpha=1-u;arc(c,'#ed8600',X,Y,z*(1+u*.85),0,tau,6)
   }
  }break}
 case 'artists':{
  const a=p.raceArtistActivePainting
  if(!a||a.layerIndex!==p.raceLayerIndex)break
  const X=px(a.x),Y=floor-z,hue=['#e63750','#ffae00','#1569dc'][a.index%3]
  for(let i=0;i<5;i++){
   const u=(a.progress*2+i*.2)%1
   c.globalAlpha=sin(u*Math.PI)
   dot(c,hue,x+(X-x)*u,y+(Y-y)*u-28*sin(u*Math.PI),3+5*u)
  }break}
 case 'trifecta':{
  if(p.raceTrifectaShockwaveUntil<=t)break
  const u=unit(1-(p.raceTrifectaShockwaveUntil-t)/.9)
  c.globalAlpha=(1-u)**2
  for(let i=0;i<3;i++){
   const a=tau*i/3-tau/4,r=z*(1+u*4)
   stroke(c,'#fb9810',6,x+r*cos(a),y+r*sin(a),x+r*cos(a+tau/3),y+r*sin(a+tau/3))
  }break}
 case 'black-hole':{
  if(!p.raceBlackHoleActive)break
  // Lift tiny wall chips into a tightening orbit at the event horizon.
  for(let i=0;i<14;i++){
   const f=(i*.618+t*1.25)%1,dx=px((i*.382)%1)-x,dy=floor-y,a=f*f*2.8
   const X=x+(dx*cos(a)-dy*sin(a))*(1-f),Y=y+(dy*cos(a)+dx*sin(a))*(1-f)
   c.globalAlpha=.9*(1-f)
   c.fillStyle=i%3?'#eac8ff':'#fff';c.fillRect(X-4,Y-4,8,8)
  }break}
 case 'meteor':{
  for(const q of p.raceBounceEffects||[]){
   if(!q.meteor||q.age>.42)continue
   const u=q.age/.42,X=px(q.x),Y=py(q.y)
   c.globalAlpha=1-u
   for(let i=-3;i<=3;i++)stroke(c,i%2?'#fa6218':'#ffbf24',5,X+i*u*40,Y-(4-Math.abs(i))*26*sin(u*Math.PI),X+i*u*36,Y-(4-Math.abs(i))*22*sin(u*Math.PI))
  }break}
 case 'berserker':{
  if(!p.raceBerserkerAxeVisible)break
  const u=(t-p.raceBerserkerAxeSwingStartedAt)/.54
  const loading=unit(1-(p.raceBerserkerNextAttackAt-t)/.37)
  const angle=u>=0&&u<1?(-1.2+2.55*(1-(1-unit(u/.59))**3)):(1.35-2.55*loading)
  const side=x>px(.78)?-1:1
  c.save();c.translate(x,y);c.scale(z*side,z)
  c.translate(.81,.28)
  const charged=unit((p.raceBerserkerAxeSwings||0)/4)
  const heat=unit((t-(p.raceBerserkerHornUntil||0))/.34)
  const size=.78+.22*heat+.18*charged
  c.scale(size,size)
  if(u>=0&&u<.59)arc(c,'#ffd158a0',0,0,1.77,Math.max(-1.2,angle-1.2),angle,.39)
  c.rotate(angle)
  if(heat>.5){
   c.save();c.globalAlpha*=.24+.11*sin(t*17)
   dot(c,'#fd260d',1.72,0,1.23);c.restore()
  }
  stroke(c,'#261622',.26,-.25,0,2,0)
  stroke(c,'#b05027',.12,-.25,0,2,0)
  for(const sign of [-1,1]){
   c.save();c.scale(1,sign)
   c.beginPath();c.moveTo(1.48,0);c.lineTo(1.99,0);c.quadraticCurveTo(2,.47,2.27,.76)
   c.quadraticCurveTo(1.79,1.12,1.06,.84);c.quadraticCurveTo(1.55,.54,1.48,0)
   c.fillStyle=heat<.5?'#b4cadf':'#d72a2f';c.fill();c.strokeStyle='#271720';c.lineWidth=.1;c.stroke()
   c.beginPath();c.moveTo(2.12,.71);c.quadraticCurveTo(1.84,.95,1.31,.78)
   c.strokeStyle=heat<.5?'white':'#ffe89f';c.lineWidth=.14;c.stroke()
   c.restore()
  }
  dot(c,'#241929',1.71,0,.25);dot(c,'#ffa935',1.71,0,.15);dot(c,'#ffc143',0,0,.16)
  c.restore()
  if(u>=.59&&u<1){
   const k=(u-.59)/.41
   c.globalAlpha=1-k
   for(const s of [-1,1])stroke(c,'#ffde72',6,x,floor-5,x+s*72*k,floor-23,x+s*170*k,floor-4)
  }break}
 case 'jackpot':{
  if(!p.raceJackpotRolls||p.raceJackpotPendingSlots)break
  const u=unit((t-p.raceJackpotSpinUntil)/.65)
  if(u===1)break
  const miss=p.raceJackpotTier==='bust',win=p.raceJackpotTier==='jackpot'
  c.globalAlpha=1-u
  for(let i=0;i<(win?14:6);i++){
   const a=i*2.4,r=z+8+u*(win?96:45)
   const X=x+cos(a)*r,Y=y+(miss?u*68:sin(a)*r)
   stroke(c,miss?'#d81c4f':'#ee9900',5,X-4,Y,X+4,Y)
   if(!miss)stroke(c,'#ffb716',4,X,Y-6,X,Y+6)
  }break}
 case 'reactor':{
  for(let i=0;i<5;i++){
   const a=-tau/4+i*tau/5
   arc(c,i<p.raceReactorCharge/20?'#ffbf22':'#17458f66',x,y,z*1.14,a+.13,a+1.12,5)
  }
  const q=p.raceReactorEffects?.at(-1)
  if(!q||q.age>.5)break
  const u=q.age/.5,X=px(q.x),Y=py(q.y)
  c.globalAlpha=(1-u)**2;arc(c,'#39e9ff',X,Y,8+w*.63*u,0,tau,12)
  break}
 case 'time-bomb':{
  if(p.raceTimeBombInfiniteDamageUntil<=t)break
  const f=unit((p.raceTimeBombInfiniteDamageUntil-t)/5)
  for(let j=0;j<12*f;j++){
   const a=-tau/4+j*tau/12,r=z*1.17
   stroke(c,'#17bbe3',5,x+r*cos(a),y+r*sin(a),x+(r+9)*cos(a),y+(r+9)*sin(a))
  }break}
 case 'antimatter-bomb':{
  const remaining=p.raceAntimatterCooldownSeconds-p.raceAntimatterCountdownElapsed
  if(remaining>1.15)break
  const f=unit(remaining/1.15)
  c.globalAlpha=1-f
  for(let i=0;i<8;i++){
   const a=i*tau/8-f*3
   arc(c,i%2?'#fa1e64':'#5446ff',x,y,z+f*f*w*.39,a,a+.44,5)
  }break}
 case 'purple-sun':
 case 'blue-sun':
 case 'phase-two-sun':{
  // The rotor is cosmetic. Highlight only the real live contact(s).
  const purple=id==='purple-sun',blue=id==='blue-sun'
  const rays=purple?[p.racePurpleSunBeam]:blue?p.raceBlueSunLasers:p.racePhaseTwoSunLasers
  for(const q of rays||[]){
   if(!q||Math.abs(b.y+q.endY*b.height-floor)>2||q.hitLayer===false)continue
   const X=px(q.endX),r=24+6*sin(t*31)
   const col=purple?'#ff5afe':blue?'#36efff':'#ff831c'
   stroke(c,col,9,X-r,floor-5,X+r,floor-5)
   stroke(c,'#fff',4,X-r*.72,floor-6,X+r*.72,floor-6)
   if(purple&&floor-y>z+12){
    const u=(t*4)%1
    dot(c,'#ff97fc',X,y+z+u*(floor-y-z),6)
   }
  }break}
 }
 c.restore()
}
