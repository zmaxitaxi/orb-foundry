// Supplement existing abilities with short readable cues in body-radius units.
export const notes={
 duplicator:'A split seam opens when a copy buds off.',
 speed:'A blue slipstream tapers behind the direction of travel.',
 orbital:'Satellite count opens the iris at the center.',
 drill:'A helical bit turns faster as the next shot loads.',
 'x-squared':'Each hit expands a square from its corners.',
 fibonacci:'Two seeds combine into the next term.',
 sylvester:'Nested brackets multiply outward.',
 lucas:'Two unequal pulses leapfrog around the perimeter.',
 tetration:'Successive powers build a rising stack.',
 professor:'A mortarboard flips upright when the form locks in.',
 trifecta:'Three corners light in sequence before the wave.',
 gravitator:'Small stones lift toward the core under gravity.',
 grower:'An expanding measuring caliper follows each size increase.',
 lazer:'The emitter tracks the exact beam angle.',
 sticky:'Amber threads stretch from the sticking surface.',
 unarmed:'A knuckle-shaped jab points along the incoming trajectory.',
 slammy:'A compression mark kicks out on landing.',
 'super-slammy':'Two ground cracks race away from a heavy slam.',
 piercer:'A pointed wake follows the sweep through each layer.',
 'ying-yang':'A reversing crescent signals the mode switch.',
 poison:'Toxic bubbles rise during ongoing damage.',
 'hydrogen-bomb':'A burning fuse shortens toward detonation.',
 'antimatter-bomb':'Opposing charges converge as the timer runs down.',
 'time-bomb':'The clock ticks around the rim and freezes at midnight.',
 'reality-bomb':'Two planes shear apart as reality shifts.',
 'tsar-bomb':'Reactor vanes vent heat on each pulse.',
 'all-in-one':'Separate power bands merge at activation.',
 breaker:'A fault line splits open on critical hits.',
 'square-root':'A square compresses down to its baseline.',
 progressive:'A winding spring reloads between damage increases.',
 random:'A tumbling die reveals the question mark between rolls.',
 lag:'A displaced scan line skips frames during glitches.'
}
const tau=2*Math.PI,clamp=v=>Math.max(0,Math.min(1,v))
export function first32(c,p,x,y,z,t,rect,event){
 const id=p.raceOrbId
 if(!Object.hasOwn(notes,id)||!z||p.raceFinishExploded||p.raceCageActive||p.raceLayerIndex>=4||p.raceDestroyedByHydrogenBomb||p.raceDestroyedByTsarBomb||p.raceDestroyedByAllInOne)return
 const dt=event?t-event.time:10
 const u=clamp(dt/.36),hit=Math.sin(Math.PI*u)**.65,angle=Math.atan2(p.raceVy||0,p.raceVx||.01)
 const floor=(rect.y+rect.height*(.25+.1425*p.raceLayerIndex)-y)/z
 const ink='#171421',w='#fff',sin=Math.sin,cos=Math.cos
 c.save();c.translate(x,y);c.scale(z,z);c.lineCap='round';c.lineJoin='round'
 function line(col,width,...v){
  c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1])
  c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 function arc(col,width,r,a,b){c.beginPath();c.arc(0,0,r,a,b);c.lineWidth=width;c.strokeStyle=col;c.stroke()}
 function dot(col,x,y,r){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
 function square(col,r,h=r){c.strokeStyle=col;c.lineWidth=.094;c.strokeRect(-r,-h,2*r,2*h)}
 switch(id){
 case 'duplicator':
  if(hit>.001){c.globalAlpha=hit;for(const side of [-1,1])line('#941765',.115,0,-.81,side*.26*hit,0,0,.81)}
  break
 case 'speed':{
  const v=Math.min(1.5,Math.abs(p.raceSpeed||0))
  c.rotate(angle);c.fillStyle='#2884ff76';c.beginPath();c.moveTo(-.95,-.23);c.lineTo(-1.44-v*(.85+.15*sin(t*24)),0);c.lineTo(-.95,.23);c.fill();break
 }
 case 'orbital':{
  const n=p.raceOrbiters||0
  if(n)arc(w,.083,.34+.07*sin(3*t),3*t,3*t+tau*Math.min(n/10,1))
  break
 }
 case 'drill':{
  const f=1-clamp(((p.raceDrillNextFireAt||t)-t)/(p.raceDrillInterval||1))
  for(let i=0;i<3;i++){const q=(t*2+f*f+i/3)%1;line('#15452c',.09,-.37+q*.27,.17+.55*q,.37-q*.27,.07+.55*q)}
  break
 }
 case 'x-squared':c.globalAlpha=hit;square('#d01537',.88+.6*u);break
 case 'fibonacci':
  c.globalAlpha=hit
  for(const s of [-1,1])dot('#006f43',s*(1-u)*1.24,-1.08-.28*hit,.125+.06*u)
  break
 case 'sylvester':
  c.globalAlpha=hit;for(const s of [-1,1])for(let i=0;i<2;i++){
   const b=s*(1+u*(i+1)*.28);line('#871121',.093,b-.17*s,-.34,b,-.34,b,.34,b-.17*s,.34)
  }break
 case 'lucas':
  for(const s of [-1,1]){const a=t*3+u*2+s*1.57;dot('#7ee2ac',.67*cos(a),.67*sin(a),s>0?.135:.088)}break
 case 'tetration':
  c.globalAlpha=hit;for(let i=0;i<Math.min(4,1+(p.raceTetrationHeight||0));i++){
   const a=-1.14-i*.22*u;line('#7925ad',.12,-.35+.055*i,a,.35-.055*i,a)
  }break
 case 'professor':{
  const rolling=p.raceProfessorRouletteUntil>t
  c.rotate(rolling?.24*sin(t*22):-.08*hit)
  c.fillStyle=ink;c.beginPath();c.moveTo(-.93,-.81);c.lineTo(0,-1.14);c.lineTo(.93,-.81);c.lineTo(0,-.56);c.fill()
  line('#cd8114',.08,.76,-.8,.82+.17*sin(t*7)*hit,-.37);break
 }
 case 'trifecta':
  for(let i=0;i<3;i++){dot((p.raceTrifectaLayerHits%3>i||p.raceTrifectaShockwaveUntil>t)?w:ink,0,-.6,.13);c.rotate(tau/3)}
  break
 case 'gravitator':
  if(p.raceGravitatorPullLevel>0)for(let i=0;i<3;i++){
   const f=(t*1.35+i/3)%1;c.globalAlpha=sin(Math.PI*f)
   dot('#582097',(i-1)*(1-f)*1.35,1+(1-f)*Math.min(2,floor-1),.11)
  }break
 case 'grower':
  c.globalAlpha=hit;for(const s of [-1,1]){
   const q=s*(1.04+.24*hit);line('#418100',.065,q,-.28,q,.28);line('#418100',.08,s*.81,0,q,0)
  }break
 case 'lazer':
  c.rotate(p.raceLaserAngle||0);dot(ink,0,.91,.25);dot(p.raceLaserHitNumberLine?w:'#ff3d61',0,.91,.135);break
 case 'sticky':
  if(p.raceStickyUntil>t)for(const s of [-1,1])line('#df730e',.095,s*.69,.62,s*(.77+.08*sin(t*19)),floor-.11,s*1.18,floor)
  break
 case 'unarmed':
  c.rotate(angle);c.translate(.19*hit,0)
  for(let i=-1;i<=1;i++)line(w,.154,-.19,i*.226,.24-.07*Math.abs(i),i*.226)
  line(w,.18,-.22,-.2,-.22,.2);break
 case 'slammy':
  if(floor<3){c.globalAlpha=hit;line('#ec2929',.16,-1.3*hit,floor-.04,1.3*hit,floor-.04)}break
 case 'super-slammy':
  c.globalAlpha=hit;for(const s of [-1,1])line('#851c24',.12,s*.48,floor,s*1.26*u,floor-.38,s*1.48*u,floor-.15,s*2.28*u,floor-.58)
  break
 case 'piercer':
  c.rotate(angle);line(w,.14,.01,-.32,.45,0,.01,.32)
  c.globalAlpha=hit;line('#596889',.12,-.95,0,-1.24-1.6*hit,0);break
 case 'ying-yang':{
  const a=(p.raceYingYangMode==='speed'?1:-1)*Math.PI*u
  c.globalAlpha=hit;arc(ink,.12,1.15,a,a+Math.PI);break
 }
 case 'poison':
  if(p.racePoisonActiveTicks>0)for(let i=0;i<3;i++){
   const q=(t*1.65+i/3)%1;c.globalAlpha=1-q;dot('#813dd7',(i-1)*1.02+.16*sin(7*q),floor-q*1.63,.17-.1*q)
  }break
 case 'hydrogen-bomb':{
  const h=1-clamp((p.raceHydrogenCountdownProgress||0)/100)
  line(ink,.11,0,-.9,.43*h,-1-.54*h);dot('#ff5714',.43*h,-1-.54*h,.145+.034*sin(t*22));break
 }
 case 'antimatter-bomb':{
  const f=clamp(p.raceAntimatterCountdownElapsed/(p.raceAntimatterCooldownSeconds||15))
  c.rotate(t*2+f**4*tau);for(const s of [-1,1])dot(s>0?'#e82761':'#554bf0',s*(1.56-.59*f),0,.16);break
 }
 case 'time-bomb':
  c.rotate(Math.floor(p.raceTimeBombCycleElapsed||0)*tau/15);line(p.raceTimeBombFreezeActive?'#099bea':'#8f223f',.13,0,-.87,0,-1.16);break
 case 'reality-bomb':{
  const k=clamp(1-(p.raceRealityNextShiftAt-t)/1.4)
  c.globalAlpha=Math.max(k,hit);for(const s of [-1,1])line(s>0?'#4740ce':'#e12247',.13,-1+s*k,-.92*s,1+s*k,-.92*s);break
 }
 case 'tsar-bomb':
  c.globalAlpha=hit;for(let j=0;j<4;j++){c.rotate(tau/4);line('#ff4100',.155,0,1.14,0,1.24+.54*hit)}break
 case 'all-in-one':{
  const f=p.raceAllInOneActive?1:clamp(1-(p.raceAllInOneNextActivationAt-t)/1.6)
  c.globalAlpha=f;c.rotate(t*2)
  for(const col of ['#158ffe','#dc2969','#ffb021']){arc(col,.14,1.58-f*.47,0,1.85);c.rotate(tau/3)}break
 }
 case 'breaker':
  if(p.raceBreakerLastCrit||event?.type==='race-breaker-crit'){c.globalAlpha=hit;line(w,.12,-.21,-.87,.12,-.23,-.21,.06,.27,.92)}
  break
 case 'square-root':c.globalAlpha=hit;square('#243143',1.12,1.12*(1-u));break
 case 'progressive':{
  const f=1-clamp(p.raceProgressiveCooldown/(p.raceProgressiveCooldownSeconds||15))
  arc('#92edff',.116,.76,-tau/4,tau*(f-.25));break
 }
 case 'random':{
  if(u>=1)break
  c.globalAlpha=hit
  const face=1+Math.floor(t*17%6)
  c.rotate(hit*.47);c.fillStyle='#7532cb';c.fillRect(-.62,-.62,1.24,1.24)
  if(face%2)dot(w,0,0,.122)
  for(const s of [-1,1]){
   if(face>1)dot(w,.4*s,.4*s,.122)
   if(face>3)dot(w,.4*s,-.4*s,.122)
   if(face===6)dot(w,.4*s,0,.122)
  }break
 }
 case 'lag':
  if(p.raceLagGlitchActive)for(let i=0;i<3;i++){
   const a=sin(Math.floor(t*15)+i*7)*.46;line(i===1?'#ea0088':'#00c4aa',.091,-.82+a,i*.34-.34,.82+a,i*.34-.34)
  }break
 }
 c.restore()
}
