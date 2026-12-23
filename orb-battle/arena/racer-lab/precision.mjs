// Show the cause on the object doing the work. No simulated children, hits or text.
import {raceCommanderDronePosition} from './legacy/simulation.js'
import {groups} from './lineup.mjs'
export const precise=new Set((groups['Teams & copies']+' '+groups.Weapons).split(' '))
const tau=Math.PI*2,ink='#121325',gold='#ffa41b',ice='#72eaff'
export function precision(c,p,d,x,y,z,t,b,e){
 if(!z||p.raceLayerIndex>=4||p.raceCageActive)return
 const id=p.raceOrbId,event=e?.type,age=e?t-e.time:10,u=Math.max(0,Math.min(1,age/.4)),pulse=Math.sin(u*Math.PI)
 const X=v=>b.x+b.width*v,Y=v=>b.y+b.height*v,surface=v=>Y(v<.25?v:.25+(v-.25)*.75)
 const floor=Y(.25+p.raceLayerIndex*.1425)
 const dot=(a,h,r,col)=>{c.beginPath();c.arc(a,h,r*z,0,tau);c.fillStyle=col;c.fill()}
 const ring=(a,h,r,col,w=.085)=>{c.beginPath();c.arc(a,h,r*z,0,tau);c.strokeStyle=col;c.lineWidth=w*z;c.stroke()}
 const line=(col,w,...v)=>{c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.lineWidth=w*z;c.strokeStyle=col;c.stroke()}
 const sweep=(a,h,r,col)=>{c.save();c.globalAlpha*=1-u;ring(a,h,r+.55*u,col);c.restore()}
 c.save()
 c.beginPath();c.rect(b.x,b.y,b.width,floor-b.y);c.clip()
 c.lineCap='round';c.lineJoin='round'
 switch(id){
 case 'duplicator':{
  // An existing copy can be the parent. Highlight the newborn, not the original.
  const child=p.raceDuplicateOrbs?.at(-1)
  if(child&&event==='race-duplicate'&&u<1){
   const a=X(child.raceX),h=Y(child.raceY)
   sweep(a,h,1.04,'#bf1077')
   line('white',.12,a-.31*z,h,a+.31*z,h);line('white',.12,a,h-.31*z,a,h+.31*z)
  }
  break}
 case 'twins':{
  const twin=p.raceTwinOrb
  if(!twin)break
  if(p.raceTwinHealing){
   for(const s of [-1,1]){const a=x+s*.28*z;line('#fff',.11,a-.15*z,y-.21*z,a+.15*z,y,a-.15*z,y+.21*z)}
   if(event==='race-twins-heal')sweep(x,y,1.03,'#10ac7b')
  }else{
   const a=X(twin.raceX),h=Y(twin.raceY),dist=Math.hypot(a-x,h-y)
   if(dist<2.3*z)break
   const f=z/dist,v=f+(1-2*f)*(.5-.5*Math.cos(6*t))
   line('#2387e461',.06,x+(a-x)*f,y+(h-y)*f,a+(x-a)*f,h+(y-h)*f)
   dot(x+(a-x)*v,y+(h-y)*v,.13,'#1382ff')
  }
  break}
 case 'snake':{
  c.save();c.translate(x,y);c.rotate(Math.atan2(p.raceVy*b.height,p.raceVx*b.width))
  dot(.45*z,-.31*z,.11,'#edffca')
  const l=z*(1.12+.28*Math.max(0,Math.sin(15*t)))
  for(const s of [-1,1])line('#e63247',.085,.94*z,0,l,0,l+.15*z,s*.14*z)
  c.restore()
  if(event==='race-snake-grow'&&u<1){
   const q=p.id===e.orbId?p:p.raceSnakeOrbs?.find(a=>a.id===e.orbId)
   const path=q?.raceSnakePath,pt=path?.[Math.max(0,path.length-1-5*e.tailOrbs)]
   if(pt)sweep(X(pt.x),Y(pt.y),.44,'#54b33b')
  }
  break}
 case 'bouncer':{
  if(event!=='race-bouncer-spawn'||u>=1)break
  const q=p.raceBouncerOrbs?.find(a=>a.id===e.orbId)
  if(!q)break
  const a=X(q.raceX),h=Y(q.raceY)
  c.globalAlpha*=1-u
  line('#f42b88',.11,a,h+.49*z,a-.21*z,h+.68*z,a+.21*z,h+.84*z,a,h+1.06*z)
  break}
 case 'commander':
  if(event?.startsWith('race-commander-')&&u<1)for(let i=0;i<2;i++){
   const q=raceCommanderDronePosition(p,i,t)
   sweep(X(q.x),surface(q.y),q.radius*b.width/z,'#148cf0')
  }
  break
 case 'scissor':
  // Actual cut and blade animation is already in gear.mjs.
  for(const q of p.raceScissorSplitEffects||[]){
   const f=Math.min(1,q.age/q.lifetime)
   c.save();c.globalAlpha*=Math.sin(f*Math.PI)
   for(const s of [-1,1]){
    const a=X(.5)+s*z*(.25+1.4*f),h=floor-.45*z
    line('#345e81',.11,a-s*.22*z,h-.2*z,a,h,a-s*.22*z,h+.2*z)
   }
   c.restore()
  }
  break
 case 'parasite':
  for(const q of p.raceParasites||[])if(q.attached){
   const a=X(q.x),h=Y(q.y),bite=.36+.12*Math.sin(t*19+q.x*15)
   for(const s of [-1,1])line('#564026',.067,a+s*.22*z,h,a+s*bite*z,h-.13*z,a+s*bite*z,floor)
   dot(a,h,.11,'#aff848')
  }
  break
 case 'vampire':{
  for(const s of [-1,1])line('white',.116,x+s*.27*z,y-.04*z,x+s*.21*z,y+.23*z)
  if(event!=='race-vampire-steal'||u>=1)break
  const pt=p.raceBounceEffects?.find(q=>Math.abs(q.age-age)<.03)
  const a=pt?X(pt.x):x
  for(let j=0;j<3;j++){
   const f=Math.max(0,u-j*.09)
   dot(a+(x-a)*f+z*.37*Math.sin(f*Math.PI),floor+(y-floor)*f,.19*pulse*(1-.2*j),'#de0a39')
  }
  ring(x,y,.82,'#ff5c68',.13*pulse+.001)
  break}
 case 'drill':
  for(const q of p.raceDrillProjectiles||[]){
   const a=X(q.x),h=surface(q.y)
   line('#1d905940',.21,a,Math.max(surface(q.startY),h-2.4*z),a,h-.55*z)
   if(q.layerIndex!=null&&q.layerIndex===p.raceLayerIndex)
    for(const s of [-1,1])for(let j=0;j<3;j++){
     const f=(8*t+j/3)%1
     dot(a+s*z*(.27+.52*f),floor-z*Math.sin(f*Math.PI)*.52,.104*(1-f),'#168447')
    }
  }
  break
 case 'boomerang':
  for(const q of p.raceBoomerangProjectiles||[]){
   c.save();c.translate(X(q.x),surface(q.y));c.rotate(Math.atan2(q.vy*b.height,q.vx*b.width))
   c.beginPath();c.moveTo(-z,0);c.quadraticCurveTo(-1.64*z,0,-2*z,.53*z)
   c.strokeStyle='#039eda8c';c.lineWidth=.105*z;c.stroke();c.restore()
  }
  break
 case 'sawblade':
  for(const q of p.raceSawbladeProjectiles||[]){
   const a=X(q.x),h=surface(q.y),r=q.radius*b.width
   if(h+r<floor-.36*z&&a-r>b.x+.36*z&&a+r<b.x+b.width-.36*z)continue
   for(let j=0;j<3;j++){
    const f=(t*7+j*.31)%1,s=q.vx>0?-1:1
    line(gold,.082,a+s*r*f,h+r*(.7-j*.19),a+s*r*(f+.49),h+r*(.47-j*.29))
   }
  }
  break
 case 'grappler':{
  const q=p.raceGrapplerPull
  if(!q)break
  const a=X(q.anchorX??q.targetX),h=surface(q.anchorY??q.targetY)
  if(!Number.isFinite(a+h))break
  const f=.24+.69*((t*5)%1)
  dot(x+(a-x)*f,y+(h-y)*f,.115,gold)
  ring(a,h,.44,'#008578')
  break}
 case 'sniper':{
  const left=p.raceSniperNextFireAt-t
  if(!(left<.35&&left>=0||event==='race-sniper-fire'&&age<.105))break
  c.translate(x,y);c.rotate(p.raceSniperGunAngle)
  if(event==='race-sniper-fire'&&age<.105){
   for(const s of [-1,0,1])line(gold,.16,z*2.85,0,z*(3.76-.36*Math.abs(s)),s*z*.36)
  }else{
   c.setLineDash([z*.18,z*.23])
   line('#50791788',.058,z*2.9,0,z*5.8,0)
  }
  break}
 case 'draftmaster':{
  const left=p.raceDraftUpgradeCalloutUntil-t
  if(!(left>0))break
  c.globalAlpha*=Math.min(1,left*5)
  ring(x,y,1.1,gold)
  c.translate(x,y)
  if(p.raceDraftLastUpgrade==='damage'){
   line('#fff',.18,-.27*z,.27*z,.33*z,-.33*z)
   line(gold,.1,-.32*z,-.07*z,.07*z,.32*z)
  }else if(p.raceDraftLastUpgrade==='projectile'){
   for(const s of [-1,0,1])dot(s*.33*z,0,.11,'#fff')
  }else for(const a of [-.28*z,.1*z])line('#fff',.12,a,-.24*z,a+.21*z,0,a,.24*z)
  break}
 case 'mines':
  for(const q of p.raceMineProjectiles||[])if(q.vy>0){
   const a=X(q.x),h=Y(q.y)
   line('#ff7823',.075,a,h-.2*z,a-.1*z,h-.44*z)
   dot(a-.1*z,h-.44*z,.09+.036*Math.sin(43*t),gold)
  }
  for(const q of p.raceBounceEffects||[])if(q.mine){
   const f=Math.min(1,q.age/.29)
   c.save();c.globalAlpha*=1-f;ring(X(q.x),Y(q.y),.3+1.2*f,'#f95b0c',.14);c.restore()
  }
  break
 case 'shrapnel':
  for(const q of p.raceShrapnelFragments||[])if(q.burst){
   const a=X(q.x),h=surface(q.y)
   dot(a,h,.091,'#ffda52')
  }
  break
 }
 c.restore()
}
