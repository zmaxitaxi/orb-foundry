// Weapon upgrades read live values only. Extra sparks and strokes stay above the HP lines.
import {draftmasterSwordPose} from './legacy/social-renderer.js'
const clamp=n=>Math.min(1,Math.max(0,n)),ink='#1a1827',gold='#ffb421',ice='#9ff7ff'
const ids=new Set('drill boomerang sawblade grappler sniper draftmaster mines shrapnel berserker'.split(' '))
function stroke(c,col,w,...v){
 c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function point(c,x,y,col,r){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
}
function clip(c,b,p){
 c.beginPath();c.rect(b.x+3,b.y+3,b.width-6,b.height*(.25+.1425*p.raceLayerIndex)-6);c.clip()
}
export function sword(c,p,x,y,z,t,b){
 const pose=draftmasterSwordPose(p,t)
 const damage=Math.min(3,p.raceDraftDamageLevel||0),shots=Math.min(3,p.raceDraftProjectileLevel||0),speed=Math.min(3,p.raceDraftSpeedLevel||0)
 const tier=Math.min(3,Math.ceil((p.raceDraftUpgradeCount||0)/2))
 const material=['#9bb1cd','#25c7f6','#f18d1b','#e64475'][tier]
 const length=1.45+.19*damage+.086*tier,w=.155+.043*damage
 c.save();if(b)clip(c,b,p)
 c.translate(x,y);c.scale(z,z);c.translate(.79,.18)
 c.lineCap='round';c.lineJoin='round'
 const a=pose.angle-Math.PI/4
 if(pose.swinging||pose.contacted){
  const arc=pose.swinging?pose.swingProgress:clamp((p.raceDraftSwordSwingUntil-t)/.16)
  c.save();c.globalAlpha*=.32*arc
  c.beginPath();c.arc(0,0,length,-.86,Math.max(-.86,a));c.lineWidth=.5+speed*.08;c.strokeStyle=material;c.stroke();c.restore()
 }
 c.rotate(a)
 stroke(c,ink,.23,-.33,0,.45,0)
 c.beginPath()
 c.moveTo(.25,-w);c.lineTo(length*.8,-w)
 if(damage>0)c.lineTo(length*.78,-w*1.53)
 c.lineTo(length+.37,0);c.lineTo(length*.8,w);c.lineTo(.25,w);c.closePath()
 c.fillStyle=material;c.fill();c.strokeStyle=ink;c.lineWidth=.09;c.stroke()
 stroke(c,'#fff',.07,.4,-w*.51,length-.1,-w*.51,length+.12,-.015)
 if(speed)for(let j=0;j<speed;j++)stroke(c,ice,.067,.55+.25*j,.09,.7+.25*j,.015)
 for(let sign of [-1,1]){
  const xy=[.22,0,.22,sign*.32,.22+shots*.08,sign*(.34+shots*.068)]
  stroke(c,ink,.225,...xy);stroke(c,tier>=2?'#ffe688':gold,.119,...xy)
 }
 point(c,.23,0,ink,.19);point(c,.23,0,shots?ice:gold,.115)
 c.restore()
}
export function steel(c,p,d,x,y,z,t,b,e){
 const id=p.raceOrbId
 if(!ids.has(id)||p.raceLayerIndex>=4||p.raceCageActive||z<=0)return
 const X=v=>b.x+b.width*v,Y=v=>b.y+b.height*(v<.25?v:.25+.75*(v-.25))
 const floor=Y(.25+.19*p.raceLayerIndex)
 c.save();clip(c,b,p);c.lineCap='round';c.lineJoin='round'
 switch(id){
 case 'berserker':{
  const rage=clamp(p.raceBerserkerRage/100)
  if(!p.raceBerserkerAxeVisible){
   // The folded steel edge heats up just before the rage swing starts.
   c.translate(x,y);c.scale(z,z);c.rotate(-.6)
   stroke(c,ink,.16,-.4,.39,.34,.39)
   stroke(c,rage>.62?'#ffda7d':'#b5cede',.095,-.39,.39,.3,.39)
   stroke(c,ink,.34,.31,.24,.31,.56)
   stroke(c,rage>.62?gold:'#c6dde9',.2,.31,.24,.31,.56)
  }else{
   for(let j=0;j<5;j++){
    const u=(j*.2+t*1.7)%1
    point(c,x+z*(1-u*.32)*Math.sin(j*3.8),y-z*(.8+u*1.23),j%2?'#fa4223':gold,z*.14*(1-u))
   }
  }break}
 case 'draftmaster':{
  const left=p.raceDraftUpgradeCalloutUntil-t
  if(left>0&&left<.32){
   const fade=left/.32
   c.globalAlpha*=fade
   for(let j=0;j<4;j++){
    const a=j*1.571+t*3
    const u=z*(1.38+.42*(1-fade))
    stroke(c,gold,4,x+Math.cos(a)*u,y+Math.sin(a)*u,x+Math.cos(a)*(u+13*fade),y+Math.sin(a)*(u+13*fade))
   }
  }break}
 case 'drill':{
  const heat=clamp(p.raceDrillDrag/18)
  for(const q of p.raceDrillProjectiles||[]){
   const a=X(q.x),h=Y(q.y)
   if(heat<.16)continue
   for(let j=0;j<3;j++){
    const u=(t*(4+heat*3)+j/3)%1,w=.34*(1-u)*z
    stroke(c,heat>.7?'#ff6c16':'#ffbf43',3+heat,a-w,h+z*(u-.4),a+w,h+z*(u-.55))
   }
   if(q.layerIndex!==p.raceLayerIndex&&floor-h>z)continue
   for(let j=0;j<6;j++){
    const f=(t*3+j/6)%1,s=j%2?1:-1
    point(c,a+s*z*(.35+f*heat*1.18),floor-z*Math.sin(f*3.14)*heat*.99,'#ff6014',5*(1-f))
   }
  }break}
 case 'boomerang':
  for(const q of p.raceBoomerangProjectiles||[]){
   if(q.vy<0)continue
   const u=clamp((p.raceBoomerangLevel+q.bounces)/9)
   c.save();c.translate(X(q.x),Y(q.y));c.rotate(Math.atan2(q.vy*b.height,q.vx*b.width));c.scale(z,z)
   c.beginPath();c.moveTo(-.56,-.3);c.quadraticCurveTo(-1.6,-.7,-2.27-u,.61+u*.4)
   c.quadraticCurveTo(-1.65,-.26,-.58,.04);c.fillStyle='#0dbdea97';c.fill()
   c.restore()
  }break
 case 'sniper':{
  const left=p.raceSniperNextFireAt-t
  if(left<0||left>.35)break
  const u=left/.35
  c.translate(x,y);c.rotate(p.raceSniperGunAngle)
  c.globalAlpha*=1-u
  const a=z*(4.7+u*.8),s=z*(.16+u*.44)
  for(const dir of [-1,1])stroke(c,'#db3221',3,a-5,dir*(s+6),a,dir*s,a+5,dir*(s+6))
  point(c,a,0,'#ff3815',3)
  break}
 case 'mines':
  for(const q of p.raceMineProjectiles||[]){
   if(!(q.vy>0))continue
   const a=X(q.x),h=b.y+q.y*b.height,u=clamp(1-(floor-h)/(z*5))
   const light=.5+.5*Math.cos(20*t-10*u*u)
   point(c,a,h,light>.53?'#ff3a13':'#a72413',z*(.071+u*.079))
   if(light>.62)point(c,a,h,'#ffe988',z*.064)
  }break
 case 'shrapnel':
  for(const q of p.raceShrapnelFragments||[]){
   const a=X(q.x),h=Y(q.y)
   const angle=Math.atan2(q.vy,q.vx),power=clamp(q.damage/18)
   const dx=z*Math.cos(angle),dy=z*Math.sin(angle),length=1.08+power*.83
   stroke(c,q.burst?'#f6541caa':'#ffa02f8c',q.burst?4:2.6,a-dx*.48,h-dy*.48,a-dx*length,h-dy*length)
   if(floor-h<z*.57)point(c,a,floor-6,'#ffc125',5)
  }break
 }
 c.restore()
}
