export const notes={
 twins:'A pulse travels between the twins, turning green during healing.',
 scissor:'Two steel cuts snap shut along the split.',
 whirlwind:'Wind shears peel off the spinning blades.',
 rgb:'Three color channels snap back together as the mode changes.',
 'x-power':'A rising staircase picks up steps with each bounce.',
 'super-x-power':'A nested pair of exponent arrows launches upward.',
 phi:'A golden spiral unfurls from the rim.',
 factorial:'Successive factors click into a multiplying fan.',
 prime:'A rotating sieve leaves only the prime positions lit.',
 integral:'A rising area fills beneath the moving curve.',
 quadratic:'A parabola rises on impact.',
 pi:'The next multiplier is counted in pink rim marks.',
 flash:'A fork of electricity trails each speed burst.',
 batman:'A grappling hook winds in as the tether fires.',
 boomerang:'A curved wake returns to the thrower.',
 magnet:'Iron filings accelerate toward the active floor.',
 mines:'A fuse burns down to the next mine drop.',
 gravity:'A falling weight speeds up with the gravity level.',
 jackpot:'Three reel lights lock in sequence.',
 'speed-impact':'A heavy landing throws a pair of compression waves.',
 ricochet:'An angular tracer folds back on the rebound.',
 commander:'A pair of signal pulses relays firing orders.',
 shrapnel:'Fragments tumble out in a widening cone.',
 roulette:'A spiral winds up before the next absorption.',
 architect:'The outline of a block assembles as construction progresses.',
 sawblade:'Sparks fly tangentially as the teeth spin up.',
 meteor:'A hot, tapered wake follows the falling stone.',
 'black-hole':'Two streams spiral inward as the singularity wakes.',
 godzilla:'A stomp sends a split through the surface.',
 centy:'The percentage grows as a calibrated arc.',
 infinity:'A light weaves continuously through the two loops.',
 charger:'Three cells fill in sequence before the next slam.'
}
const tau=Math.PI*2,clamp=n=>Math.min(1,Math.max(0,n)),piDigits='31415926535897932384626433832795028841971693993751'
const polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r]
export function middle32(c,p,x,y,z,t,rect,event){
 const id=p.raceOrbId
 if(!notes[id]||!z||p.raceFinishExploded||p.raceChargerVisible===false&&id==='charger'||p.raceBlackHoleVisible===false&&id==='black-hole')return
 const age=event?t-event.time:10,u=clamp(age/.42),beat=1-u,step=p.raceBounces||0
 const dir=p.raceVx<0?-1:1, floor=(rect.y+(.25+.1425*p.raceLayerIndex)*rect.height-y)/z
 const line=(col,w,...xy)=>{
  c.beginPath();c.moveTo(xy[0],xy[1])
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 const dot=(col,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
 const arc=(col,w,r,a,b)=>{c.beginPath();c.arc(0,0,r,a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 const ink='#182639',gold='#ee9300',blue='#247ec6',teal='#0a947b',purple='#8c4cd4',white='#fff'
 c.save()
 c.beginPath();c.rect(rect.x,rect.y,rect.width,rect.height);c.clip()
 c.translate(x,y);c.scale(z,z);c.lineCap='round';c.lineJoin='round'
 switch(id){
 case 'twins':{
  const twin=p.raceTwinOrb
  if(p.raceTwinHealing){line('#8dffd3',.16,-.26,0,.26,0);line('#8dffd3',.16,0,-.26,0,.26)}
  else if(twin){
   const dx=(rect.x+rect.width*twin.raceX-x)/z,dy=(rect.y+rect.height*twin.raceY-y)/z,d=Math.hypot(dx,dy)
   if(d>2.25){c.rotate(Math.atan2(dy,dx));line('#298dee55',.055,1,0,d-1,0);dot(blue,1+(d-2)*(.5+.5*Math.sin(t*7)),0,.13)}
  }break}
 case 'scissor':
  if(beat&&p.raceScissorSplitCount)for(const s of [-1,1]){c.globalAlpha=beat;line('#59637b',.115,s*.28,1,s*(.3-u*1.7),1+u*.81)}
  break
 case 'whirlwind':
  for(let i=0;i<3;i++){
   const a=(p.raceWhirlwindRotation||0)+i*tau/3
   arc('#197a9866',.064,2.21,a-.32-Math.min(.6,(p.raceWhirlwindRotationSpeed||0)*.04),a)
  }break
 case 'rgb':
  for(let j=0;j<3;j++){let a=t*2+tau*j/3;arc(['#ec2764','#0eb986','#3463ff'][j],.105,1.14+beat*.39,a,a+.85)}
  break
 case 'x-power':{
  const n=Math.min(5,1+step)
  for(let i=0;i<n;i++){const a=.58+.23*i,b=-.92-i*.22+beat*.14;line(purple,.09,a,b,a+.23,b,a+.23,b-.22)}
  break}
 case 'super-x-power':
  for(let j=0;j<2;j++){const a=1.05+j*.38+.31*beat;line(j?purple:ink,.109,.58,-a,.89,-a-.27,1.19,-a)}
  break
 case 'phi':{
  const points=[]
  for(let j=0;j<=24;j++){const a=j/24*3.35;points.push(...polar(a+t*.8,1.02*Math.exp(.306*a*.55)))}
  line('#d99700',.1,...points);dot(gold,...points.slice(-2),.128);break}
 case 'factorial':
  for(let i=0;i<Math.min(9,step+1);i++){const a=-2.78+.30*i;line('#d9451e',.11,...polar(a,1.12),...polar(a,1.36+.32*beat))}
  break
 case 'prime':
  for(let i=1;i<=11;i++){const a=i*tau/11+t*.52;dot([2,3,5,7,11].includes(i)?teal:'#15443e38',...polar(a,1.23),i===(p.racePrimeHits%11)+1?.158:.075)}
  break
 case 'integral':
  c.scale(-dir,1)
  for(let i=0;i<7;i++){
   const a=1.11+.17*i,b=.23+Math.sin(i*.42)*.67
   line('#9173ee7a',.118,a,.54,a,.54-b*(.55+clamp(p.raceIntegralCharge||0)*.6))
  }break
 case 'quadratic':
  c.globalAlpha=beat;c.beginPath();c.moveTo(-1.6,-u);c.quadraticCurveTo(0,2.8+u,1.6,-u);c.lineWidth=.1;c.strokeStyle=blue;c.stroke();break
 case 'pi':
  for(let i=0;i<Number(piDigits[step%piDigits.length]);i++){const a=-Math.PI/2+i*tau/10;line('#d5166e',.115,...polar(a,1.13),...polar(a,1.33+beat*.15))}
  break
 case 'flash':{
  const charged=p.raceFlashSuperchargeUntil>t
  c.scale(-dir*(charged?1.6:1),1)
  line('#e67800',.13,1,0,1.64,-.19,1.48,.2,2.15+.17*Math.sin(t*30),-.11);break}
 case 'batman':
  c.rotate(-t*3);arc(ink,.13,.55,0,4.15);line(ink,.128,-.3,-.46,-.3,-.12);break
 case 'boomerang':{
  const a=t*3.8;arc('#0787c8',.09,1.29,a-1.3,a);c.rotate(a);line(ink,.116,1.02,-.23,1.29,.09,1.57,-.14);break}
 case 'magnet':
  for(let i=-1;i<=1;i++){const a=(t*1.65+.32*i+1)%1,h=Math.min(floor,3.5);if(h>1.4)line('#962e61',.102,i*.56,1+a*a*(h-1),i*.56,1.18+a*a*(h-1))}
  break
 case 'mines':{
  const f=clamp((p.raceMineCooldown||0)/3);line(ink,.105,0,-.92,.14,-1.15,.45*f+.14,-1.15-.24*f)
  dot('#ff4400',.45*f+.14,-1.15-.24*f,.14+.05*Math.sin(35*t));break}
 case 'gravity':{
  const f=(t*(.95+.14*p.raceGravityLevel))%1
  c.globalAlpha=1-f;line(purple,.125,1.16,-1+1.86*f*f,1.16,-.65+1.86*f*f);dot(purple,1.16,-.65+1.86*f*f,.126);break}
 case 'jackpot':
  for(let i=0;i<3;i++){const rolling=p.raceJackpotSpinUntil>t+i*.13;dot(ink,(i-1)*.42,.31,.157);dot(rolling&&Math.sin(t*22+i*2)>0?white:p.raceJackpotSlotMultipliers?.[i]>1?'#00e583':'#ff5b40',(i-1)*.42,.31,.097)}
  break
 case 'speed-impact':
  c.globalAlpha=beat;for(let j=0;j<2;j++){c.beginPath();c.ellipse(0,floor-.08,.69+u*(2+j),.17+j*.16,0,0,tau);c.lineWidth=.079;c.strokeStyle='#657784';c.stroke()}break
 case 'ricochet':
  c.globalAlpha=beat;c.scale(-dir,1);line(blue,.104,.75,-.9,1.54,-1.31,2.49,-.47);dot(blue,1.54,-1.31,.13);break
 case 'commander':
  c.globalAlpha=beat;for(let i=0;i<2;i++)arc(blue,.091,1.09+.78*u+i*.27,-2.11,-1.03);break
 case 'shrapnel':
  c.globalAlpha=beat;c.scale(-dir,1)
  for(let j=-2;j<=2;j++){c.save();c.rotate(j*.38);c.translate(1+u*(2-.23*Math.abs(j)),0);c.rotate(u*j*6);c.fillStyle=j%2?ink:gold;c.fillRect(-.12,-.07,.24,.14);c.restore()}break
 case 'roulette':{
  const left=p.raceRouletteNextAbsorbAt-t
  if(left>0&&left<1.4)for(let i=0;i<3;i++){const a=i*tau/3-left*5;dot('#df147f',...polar(a,1+left),.14*(1-left/1.4))}
  break}
 case 'architect':{
  const f=p.raceArchitectPendingType?clamp((t-p.raceArchitectBuildStartedAt)/1.5):0
  if(f)line(ink,.105,-.46,-1.12,-.46,-1.12-f*.6,.46,-1.12-f*.6,.46,-1.12);break}
 case 'sawblade':
  for(let i=0;i<3;i++){const f=(t*4+i*.31)%1;c.globalAlpha=1-f;line(gold,.11,.35+f,.91+.25*i,.71+f*1.3,.87+i*.29)}
  break
 case 'meteor':
  c.rotate(Math.atan2(p.raceVy,p.raceVx));for(let j=-1;j<=1;j++)line(j?gold:'#fb411d',.18,-1,j*.38,-2.14+.45*Math.abs(j)+.23*Math.sin(t*19+j),j*.18)
  break
 case 'black-hole':
  for(let i=0;i<2;i++){const v=[];for(let j=0;j<18;j++)v.push(...polar(t*3+i*Math.PI+j*.132,(p.raceBlackHoleActive?3:1.1)*(1.9-j*.06)))
   line('#8d38e7',.095,...v)}break
 case 'godzilla':
  c.globalAlpha=beat;for(const s of [-1,1])line(ink,.102,s*.34,floor,s*(1+u),floor-.28,s*(1.2+u),floor-.07,s*(1.4+u*2),floor-.37);break
 case 'centy':
  arc(ink,.12,1.15,-tau/4,-tau/4+tau*clamp(p.raceCentyPercent/100));dot(ink,...polar(-tau/4+tau*clamp(p.raceCentyPercent/100),1.15),.1+.05*beat);break
 case 'infinity':
  dot('#45f7fb',Math.sin(5*t)*.51,Math.sin(10*t)*.22,.116);break
 case 'charger':{
  const f=clamp(1-(p.raceChargerNextAt-t)/Math.max(.01,p.raceChargerInterval))
  for(let j=0;j<3;j++){c.fillStyle=j<3*f?'#63fa94':'#143927';c.fillRect(-.44+j*.315,.38,.23,.15)}break}
 }
 c.restore()
}
