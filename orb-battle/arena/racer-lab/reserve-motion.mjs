// Draw from current fighter state only. Child and wall coordinates are lane-local.
export const notes={
 unarmed:'The knuckle jab gains a longer white slipstream as speed grows.',
 'super-slammy':'A heavier landing sends a wider red fault through the surface.',
 breaker:'A rising red rim splits into a jagged fracture on a critical hit.',
 flash:'The regular spark branches into a double electric wake during supercharge.',
 batman:'A moving cable lock marks a real defensive grapple and spinning blades carry a short curved wake.',
 magnet:'Two field lines bend toward the floor in proportion to magnetic pull.',
 'speed-impact':'The landing sends two widening pressure fronts from the impact point.',
 ricochet:'Every rebound heats the live cannonball trail from cyan to amber.',
 godzilla:'A growing amber sweep alternates with a paired stomp on the actual attack cycle.',
 charger:'A vertical green strike marks the landing after each teleport.',
 turret:'New turrets deploy in a halo and each cannon flashes along its firing axis.',
 leech:'Emerald droplets climb from the attached wall as the siphon levels up.',
 crusher:'Heavier impacts widen a fault and echo at the next damaged wall.',
 needle:'A stitch flashes at the edge of the second wall only when piercing damage lands.',
 snowball:'The rolling shell sheds larger ice chips as it grows.',
 critical:'A golden arc tracks critical chance and a star flares on successful rolls.'
}
const tau=Math.PI*2,sat=v=>Math.max(0,Math.min(1,v))
export function reserveMotion(c,p,d,x,y,z,t,b,e){
 const id=p.raceOrbId
 if(!Object.hasOwn(notes,id)||p.raceLayerIndex>=4||p.raceCageActive||!(z>0))return
 const X=v=>b.x+b.width*v,Y=v=>b.y+b.height*v,ground=i=>Y(.25+i*.1425),floor=ground(p.raceLayerIndex)
 const age=e?t-e.time:20,u=sat(age/.34),hit=e?.type,angle=Math.atan2(p.raceVy*b.height,p.raceVx*b.width)
 const point=p.raceBounceEffects?.find(q=>Math.abs(q.age-age)<.025)
 const origin=point?X(point.x):x
 function line(col,w,...a){
  c.beginPath();for(let j=0;j<a.length;j+=2)c.lineTo(a[j],a[j+1])
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function arc(col,w,a,h,r,start=-tau/4,len=tau){
  c.beginPath();c.arc(a,h,r,start,start+len);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 c.save();c.lineCap=c.lineJoin='round'
 // Side seam keeps transferred damage off the central HP readout.
 if(u<1&&(hit==='race-needle-pierce'||hit==='race-crusher-impact'&&e.bleedApplied>0)){
  const h=ground(e.pierceLayerIndex??e.bleedLayerIndex)
  c.save();c.globalAlpha=1-u
  for(const s of [-1,1]){
   const a=X(s<0?.96:.04)
   if(id==='needle')line('#1668cf',5,a,h-26,a,h+15,a-s*9,h+4)
   else line('#994728',7,a,h+6,a+s*b.width*.19*u,h+6)
  }
  c.restore()
 }
 c.beginPath();c.rect(b.x+4,b.y+4,b.width-8,floor-b.y-5);c.clip()
 switch(id){
 case 'unarmed':case 'flash':{
  const boost=p.raceFlashSuperchargeUntil>t,v=sat(p.raceSpeed/48)
  if(id==='flash'&&!boost)break
  c.translate(x,y);c.rotate(angle);c.scale(z,z)
  for(const s of [-1,1]){
   if(boost)line('#ffb31a',.11,-.75,s*.64,-1.74,s*.92,-1.56,s*.56,-2.9,s*(.85+.23*Math.sin(35*t)))
   else if(v>.14)line('#839bbc',.13,-.86,s*.59,-1-1.48*v,s*.59)
  }break}
 case 'super-slammy':case 'crusher':case 'speed-impact':case 'charger':{
  if(u>=1||!(hit==='race-bounce'&&e.surface==='number-line'||['race-crusher-impact','race-speed-impact','race-charger-slam'].includes(hit)))break
  const a=hit==='race-speed-impact'?X(e.x/960):hit==='race-charger-slam'?X(e.x):origin
  const h=ground(e.layerIndex),span=z*(1+u*(1+2*sat(p.raceDamage/50)))
  c.globalAlpha=1-u
  if(id==='charger'){
   if(hit==='race-charger-slam'){
    const width=8+sat(p.raceChargerSlams/10)*13
    line('#31cf88',width,a,b.y,a,h);line('#bcffe2',width*.34,a,b.y,a,h)
   }
  }else if(id==='speed-impact'){
   for(let j=1;j<=2;j++){c.beginPath();c.ellipse(a,h,span*j,z*j*u*.49,0,Math.PI,tau);c.strokeStyle='#3568be';c.lineWidth=5;c.stroke()}
  }else for(const s of [-1,1]){
   const crusher=id==='crusher',k=crusher?sat(e.weight/23):sat(p.raceDamage/75)
   line(crusher?'#8c4728':'#d73426',4+5*k,a,h-4,a+s*span*.55,h-17,a+s*span*.72,h-7,a+s*span,h-z*(.3+.6*k))
  }break}
 case 'breaker':case 'critical':{
  const red=id==='breaker',col=red?'#fb3655':'#e88c08'
  arc(col,4,x,y,z*1.15,-tau/4,tau*sat(red?p.raceBreakerCritChance/100:p.raceCriticalChance))
  if(u<1&&hit==='race-breaker-crit'){
   c.globalAlpha=1-u
   for(const s of [-1,1])line(col,6,origin,floor,origin+s*31,floor-34,origin+s*41,floor-22,origin+s*96,floor-48)
  }break}
 case 'batman':{
  const hook=p.raceBatmanGrapple
  if(hook){
   const f=sat(hook.elapsed/hook.fireSeconds)
   arc('#ffad15',5,x+(X(hook.anchorX)-x)*f,y+(Y(hook.anchorY<.25?hook.anchorY:.25+(hook.anchorY-.25)*.75)-y)*f,9)
  }
  for(const q of p.raceBatarangProjectiles.slice(-4))arc('#d4a315',4,X(q.x),Y(q.y<.25?q.y:.25+.75*(q.y-.25)),18,t*8,2.7)
  break}
 case 'magnet':{
  const power=sat(p.raceMagnetPull/1.35)
  if(power<.09)break
  c.globalAlpha=power
  for(const s of [-1,1]){
   c.beginPath();c.moveTo(x+s*z*.7,y+z*.7);c.quadraticCurveTo(x+s*z*(2+power),y+z,x+s*z*1.6,floor)
   c.strokeStyle=s>0?'#e5436c':'#3096cc';c.lineWidth=4;c.stroke()
  }break}
 case 'ricochet':
  for(const q of p.raceRicochetProjectiles){
   const k=sat(q.bounces/5),a=Math.atan2(q.vy*b.height,q.vx*b.width),X0=X(q.x),Y0=Y(q.y<.25?q.y:.25+(q.y-.25)*.75)
   if(!k)continue
   line(k>.5?'#f47f13':'#25bee2',5,X0-14*Math.cos(a),Y0-14*Math.sin(a),X0-(20+42*k)*Math.cos(a),Y0-(20+42*k)*Math.sin(a))
  }break
 case 'godzilla':{
  const f=1-(p.raceGodzillaAttackUntil-t)/.86
  if(f<0||f>=1)break
  const r=z*(1.2+sat(p.raceGodzillaSwipes/5)*1.4)
  c.globalAlpha=1-f
  if(p.raceGodzillaAttackKind==='tail')arc('#ff9f14',9,x,y,r,-Math.PI+f*2.6,1.47)
  else for(const s of [-1,1])line('#f79727',9,x+s*z*.4,floor-6,x+s*r*(1+f),floor-6)
  break}
 case 'turret':
  for(const q of p.raceTurrets){
   const a=X(q.x),h=Y(q.y),f=t-q.startedAt
   if(f<.35)arc('#499ce1',4,a,h,z*(.82+f))
   if(q.nextFireAt-t>.8)line('#ff9024',7,a+z*Math.cos(q.angle),h+z*Math.sin(q.angle),a+1.63*z*Math.cos(q.angle),h+1.63*z*Math.sin(q.angle))
  }break
 case 'needle':{
  const u=sat(p.raceNeedlePiercedDamage/130)
  c.translate(x,y);c.scale(z,z)
  line('#eefaff',.14,0,-.44,0,.67)
  line('#1e6dd0',.105,0,.89,0,1+u*.7)
  break}
 case 'leech':
  if(p.raceStickyUntil>t)for(const s of [-1,1])for(let j=0;j<3;j++){
   const f=(t*(1+sat(p.raceLeechLevel/12))+j/3)%1
   arc('#39d58d',4,x+s*z*(.61+Math.sin(f*Math.PI)*.51),floor-1.13*z*f,z*.087)
  }break
 case 'snowball':
  if(!p.raceSnowballFalling)for(let i=0;i<5;i++){
   const f=(t*2+i*.2)%1,a=x-Math.sign(p.raceVx)*z*(.57+1.1*f)
   c.globalAlpha=1-f
   line('#66b6f5',3+sat(p.raceSnowballSize/3)*4,a,floor-z*f*.54,a+4,floor-z*f*.54-4)
  }break
 }
 c.restore()
}
