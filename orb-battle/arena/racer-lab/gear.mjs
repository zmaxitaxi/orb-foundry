import {sword} from './steel.mjs'
// Racer's compact track draws the actual projectile paths in lane space.
// All drawing below is vector geometry, with distance measured in local radii.
const ink='#151422',steel='#afc8db',ice='#eeffff',gold='#ffbb32',turn=2*Math.PI
const Y=(rect,y)=>rect.y+rect.height*(y<.25?y:.25+.75*(y-.25))
const X=(rect,x)=>rect.x+rect.width*x
function at(c,x,y,z,angle=0){
 c.save();c.translate(x,y);c.scale(z,z);c.rotate(angle)
 c.lineJoin='round';c.lineCap='round'
}
function line(c,col,w,...xy){
 c.beginPath();c.moveTo(xy[0],xy[1])
 for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function disc(c,x,y,r,col,b=0){
 c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=col;c.fill()
 if(b){c.strokeStyle=ink;c.lineWidth=b;c.stroke()}
}
function fill(c,col,w){
 c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=w;c.stroke()
}
function blade(c,a,teeth,heat=0){
 c.save();c.rotate(a);c.beginPath()
 for(let i=0;i<teeth;i++){
  const phase=i*turn/teeth
  c.lineTo(.72*Math.cos(phase),.72*Math.sin(phase))
  c.lineTo(Math.cos(phase+.31),Math.sin(phase+.31))
 }
 fill(c,heat>.78?'#fff7b0':heat>.36?'#ff6c15':steel,.087)
 if(heat>.36){c.beginPath();c.arc(0,0,.66,0,turn);c.strokeStyle=heat>.78?'#ff4c12':'#ffcd49';c.lineWidth=.14;c.stroke()}
 disc(c,0,0,.56,ice,.055);disc(c,0,0,.245,gold,.085)
 for(let i=0;i<3;i++){c.rotate(turn/3);disc(c,.421,0,.071,ink)}
 c.restore()
}
function rounds(c,shots,rect,sniper=false){
 for(const q of shots||[]){
  if(q.completed)continue
  at(c,X(rect,q.x),Y(rect,q.y),Math.max(7,(q.radius||.015)*rect.width),Math.atan2(q.vy,q.vx))
  const tier=q.ammoTier||0,col=sniper?'#d2fb50':[gold,'#61ebff','#ff5043'][tier]
  line(c,col+'70',.47,-(sniper?4.6:2.48),0,0,0)
  line(c,ink,1.28,-.83,0,.63,0)
  line(c,col,.91,-.79,0,.64,0)
  line(c,ink,.16,-.49,-.42,-.49,.42)
  line(c,ice,.16,-.15,-.21,.5,-.21)
  c.restore()
 }
}
function strike(c,e,rect,z){
 const f=Math.min(1,e.age/(e.lifetime||.64)),slash=e.kind==='sword'
 if(f>=1)return
 at(c,X(rect,e.x),Y(rect,e.y),z,slash?-.16:0)
 c.globalAlpha*=(1-f)**1.6
 if(slash){
  const w=1.45+f
  line(c,'#2477dd',.25,-w,0,w,0)
  line(c,ice,.105,-w,0,w,0)
 }
 for(let i=0;i<5;i++){
  const a=Math.PI*(.12+i*.19),l=.28+f*.91,h=l+(i%2?.37:.73)*(1-f)
  line(c,i%2?'#e1502a':'#ffa41f',.123,l*Math.cos(a),-l*Math.sin(a),h*Math.cos(a),-h*Math.sin(a))
 }
 c.restore()
}
export function gear(r){
 r.drawRaceDraftmasterWeapons=sword
 const orb=r.drawRaceOrb.bind(r),gun=r.drawRaceSniperWeapon.bind(r)
 let clock=0,board
 r.drawRaceOrb=(c,p,d,x,y,z,t,b)=>{clock=t;board=b;orb(c,p,d,x,y,z,t,b)}
 // Replace the tall fallback flame sprite that could obscure wall numbers.
 r.drawRaceBerserkerFire=(c,p,x,y,z,t)=>{
  if(!board||!p.raceBerserkerRageActive||p.raceLayerIndex>=4)return
  c.save();c.beginPath();c.rect(board.x,board.y,board.width,board.height*(.25+.1425*p.raceLayerIndex));c.clip()
  c.translate(x,y);c.scale(z,z)
  for(let i=-2;i<=2;i++){
   const wind=Math.sin(9*t+i*2.7)
   const h=1.49+.26*wind-.14*Math.abs(i)
   const dx=.42*i
   c.beginPath();c.moveTo(dx-.36,.35)
   c.quadraticCurveTo(dx-.49,-.71,dx+.27*wind,-h)
   c.quadraticCurveTo(dx+.13,-.86,dx+.4,.34)
   c.fillStyle=i%2?'#f73721':'#ff951c';c.fill()
  }
  c.restore()
 }
 r.drawRaceSniperWeapon=(c,p,x,y,z)=>{
  if(p.raceOrbId!=='sniper')return
  const angle=p.raceSniperGunAngle,elapsed=clock-(p.raceSniperNextFireAt-p.raceSniperFireCooldown)
  const kick=p.raceSniperShots&&elapsed>=0?.34*z*Math.max(0,1-elapsed/.14)**2:0
  gun(c,p,x-kick*Math.cos(angle),y-kick*Math.sin(angle),z)
 }

 r.drawRaceBoomerangProjectiles=(c,p,d,rect)=>{
  for(const q of p.raceBoomerangProjectiles||[]){
   at(c,X(rect,q.x),Y(rect,q.y),rect.width*(q.radius||.07),q.rotation||0)
   c.beginPath();c.arc(0,0,.92,.6,1.75);c.strokeStyle='#169bc87a';c.lineWidth=.072;c.stroke()
   c.beginPath();c.moveTo(-.88,.38);c.lineTo(-.18,-.39);c.quadraticCurveTo(0,-.57,.18,-.39)
   c.lineTo(.88,.38);c.quadraticCurveTo(.9,.57,.67,.5);c.lineTo(0,.014)
   c.lineTo(-.67,.5);c.quadraticCurveTo(-.9,.57,-.88,.38);fill(c,'#15c8ef',.07)
   for(const side of [-1,1])line(c,ice,.091,.53*side,.05,.41*side,.22)
   c.restore()
  }
 }
 r.drawRaceWeaponMount=(c,id,x,y,z,t)=>{
  if(id==='sawblade'){
   at(c,x,y,z*.607);blade(c,t*5,8);c.restore()
  }else if(id==='ricochet'){
   at(c,x,y,z,r.raceRicochetMountFrame(t).rotation*4-.39)
   line(c,ink,.49,.52,0,1.27,0);line(c,steel,.27,.55,0,1.27,0)
   line(c,ink,.15,1.35,-.25,1.35,.25);disc(c,.34,0,.32,ice,.107);disc(c,.34,0,.14,ink)
   c.restore()
  }
 }
 r.drawRaceRicochetProjectiles=(c,p,rect)=>{
  for(const q of p.raceRicochetProjectiles||[]){
   at(c,X(rect,q.x),Y(rect,q.y),rect.width*(q.radius||.018),Math.atan2(q.vy,q.vx))
   line(c,'#259ad8a6',.37,-2.8,0,-.64,0)
   disc(c,0,0,1,'#31dafa',.21);disc(c,.2,-.21,.37,ice);c.restore()
  }
 }
 r.drawRaceSawbladeProjectiles=(c,p,rect)=>{
  for(const q of p.raceSawbladeProjectiles||[]){
   at(c,X(rect,q.x),Y(rect,q.y),rect.width*(q.radius||.038));blade(c,q.rotation||0,10,Math.min(1,p.raceSawbladeShots/7));c.restore()
  }
 }
 r.drawRaceScissorSplitEffects=(c,p,rect,z)=>{
  for(const e of p.raceScissorSplitEffects||[]){
   const f=Math.min(1,e.age/(e.lifetime||.5)),open=.06+.54*(1-Math.min(1,3*f))**2
   at(c,X(rect,e.x),Y(rect,e.y),z)
   c.globalAlpha*=1-f**2
   for(const side of [-1,1]){
    c.save();c.rotate(side*open)
    line(c,ink,.23,0,-.72,0,.92);line(c,steel,.102,0,-.74,0,.91)
    disc(c,.21*side,-.83,.255,'#fd7257',.084);disc(c,.21*side,-.83,.114,ice)
    c.restore()
    line(c,'#3688bc',.08,side*(.28+f),-.13,side*(.52+f),-.35)
   }
   disc(c,0,0,.129,gold,.063);c.restore()
  }
 }
 r.drawRaceGrappler=(c,p,d,rect,z)=>{
  if(p.raceOrbId!=='grappler')return
  const pull=p.raceGrapplerPull,rope=p.raceGrapplerRope,anchored=pull||rope?.attached||p.raceGrapplerAttached
  const hook=pull?{x:pull.anchorX??pull.targetX,y:pull.anchorY??pull.targetY}:anchored?
   {x:rope?.x2??p.raceGrapplerAnchor?.x,y:rope?.y2??p.raceGrapplerAnchor?.y}:p.raceGrapplerProjectiles?.[0]
  const x=X(rect,p.raceX),y=rect.y+p.raceY*rect.height
  let a=p.raceGrapplerGunAngle??Math.PI/2
  if(Number.isFinite(hook?.x)&&Number.isFinite(hook.y)){
   const hx=X(rect,hook.x),hy=Y(rect,hook.y);a=Math.atan2(hy-y,hx-x)
   c.save();c.lineCap='round'
   const mx=x+Math.cos(a)*z*.82,my=y+Math.sin(a)*z*.82
   line(c,ink,z*.153,mx,my,hx,hy)
   const chain=p.raceGrapplerHits>=2
   if(chain){
    line(c,ink,z*.27,mx,my,hx,hy)
    c.setLineDash([.28*z,.135*z])
   }else if(!anchored)c.setLineDash([.23*z,.16*z])
   line(c,chain?steel:'#56ecd7',z*(chain?.138:.066),mx,my,hx,hy);c.restore()
   at(c,hx,hy,z*(chain?1.32:1),a)
   if(chain)disc(c,0,0,.46,anchored?'#ffc61366':'#20ddf356')
   for(const side of [-1,1]){
    const path=[-.4,0,.06,0,-.24,.32*side]
    line(c,ink,.185,...path);line(c,anchored?gold:steel,.086,...path)
   }
   c.restore()
  }
  at(c,x,y,z,a);line(c,ink,.36,.52,0,1,0);disc(c,.64,0,.25,'#73fbe7',.09);disc(c,.64,0,.11,ink);c.restore()
 }
 r.drawRaceHackerChildSniperBullets=(c,p,rect)=>rounds(c,p.raceSniperBullets,rect,true)
 const expansion=r.drawRaceExpansionEffects.bind(r)
 r.drawRaceExpansionEffects=(c,p,d,rect,z,t)=>{
  // Keep all native secondary effects. Replace only the two sprite paths.
  const draft=p.raceOrbId==='draftmaster',sniper=p.raceOrbId==='sniper'
  c.save()
  if(p.raceOrbId==='reactor'){
   c.beginPath();c.rect(rect.x,rect.y,rect.width,rect.height*(.25+.1425*p.raceLayerIndex));c.clip()
  }
  expansion(c,draft?{...p,raceDraftBullets:[],raceDraftImpactEffects:[]}:sniper?{...p,raceSniperBullets:[]}:p,d,rect,z,t)
  c.restore()
  if(draft){
   for(const impact of p.raceDraftImpactEffects||[])strike(c,impact,rect,z)
   rounds(c,p.raceDraftBullets,rect)
  }else if(sniper)rounds(c,p.raceSniperBullets,rect,true)
 }
}
