import {fleet,admiral,broodChamber} from './phase-actors.mjs'
import {wing,vampireCrest,pads,enhance} from './phase-forms.mjs'
import {raceCommanderDronePosition} from './legacy/simulation.js'
const {sin,cos,PI,min,max}=Math,T=PI*2,ink='#101625'
const unit=x=>min(1,max(0,x)),smooth=x=>unit(x)**2*(3-2*unit(x))
function paint(c,f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function disc(c,x,y,r,f,s,w){c.beginPath();c.arc(x,y,r,0,T);paint(c,f,s,w)}
function box(c,x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(c,f,s,l)}
function poly(c,a,f,s,w){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();paint(c,f,s,w)}
function mount(c,x,y,z){c.save();c.translate(x,y);c.scale(z,z);c.lineJoin='round';c.lineCap='round'}
function orb(c,light,mid,shadow){
 const g=c.createRadialGradient(-.33,-.45,.07,-.19,-.19,1.28)
 g.addColorStop(0,light);g.addColorStop(.62,mid);g.addColorStop(1,shadow)
 disc(c,0,0,.97,g,ink,.085)
}
export const beads=e=>Math.round(e.stealPercent*100)
function vampire(c,p,x,y,z,t,b,h,events){
 const age=t-(events?.findLast(q=>!q.charge)?.time??-10),flap=sin(min(1,age/.41)*PI)
 for(const e of events||[]){
  const dt=t-e.time
  if(dt<0||dt>.56)continue
  const n=beads(e),wall=b.y+b.height*(.25+.1425*e.layerIndex)-11
  if(e.charge){
   const u=dt/.245
   if(u<1){
    const R=z*(1.28+.79*sin(u*PI))
    for(let j=0;j<n;j++){
     const a=-PI/2+T*(j/n+u*.08)
     disc(c,x+R*cos(a),y+R*sin(a),min(7,2.45*R/n)*sin(u*PI),'#fc335a','#ffc2cd',1.3)
    }
   }
   continue
  }
  e.origin??=x
  const reach=min(b.width*.69,z*(1.6+.62*n))
  const center=min(b.x+b.width-12-reach/2,max(b.x+12+reach/2,e.origin))
  // Each earned percentage point draws one distinct bead, in waves of ten.
  for(let j=0;j<n;j++){
   const row=Math.floor(j/10),columns=min(10,n-row*10)
   const k=(j%10+.5)/columns-.5
   const u=(dt-.028*row-.014*(j%3))/.384
   if(u<0||u>1)continue
   const v=u*u,arc=sin(PI*u)
   const start=center+reach*k
   const X=(1-v)*start+v*x
   const Y=max(b.y+13,wall*(1-v)+v*y-arc*(z*(.97+.44*row)+27*cos(k*PI)))
   const radius=(n<8?11:n<24?8.7:6.9)*(.58+.48*arc)
   disc(c,X,Y,radius,row%2?'#ff6185':'#ff1a4b','#87012c',2)
   disc(c,X-radius*.25,Y-radius*.29,radius*.27,'#fff9df')
  }
 }
 mount(c,x,y,z)
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(.55,.01);c.rotate(.25-.62*flap)
  wing(c,p,flap);c.restore()
 }
 disc(c,0,0,.97,'#a50532','#510826',.084)
 disc(c,0,0,.87,flap>.65?'#ed123e':'#cb002f');vampireCrest(c,p)
 for(const side of [-1,1]){
  poly(c,[.12*side,-.22,.57*side,-.38,.45*side,-.08,.22*side,-.055],'#fff4cb')
  poly(c,[.14*side,.15,.48*side,.15,.29*side,.66],'#fff')
 }
 c.restore()
}
function squadron(c,p,x,y,z,t,b){
 for(let i=0;i<2;i++){
  const pos=raceCommanderDronePosition(p,i,t),next=raceCommanderDronePosition(p,i,t+.08)
  const tilt=(next.x-pos.x)*14
  fleet(c,p,i,pos,tilt,b,t,z)
 }
 for(const q of p.raceCommanderProjectiles){
  const missile=q.kind==='missile'
  mount(c,b.x+b.width*q.x,b.y+b.height*q.y,z*(missile?.73:.48))
  c.rotate(-Math.atan2(q.vx*b.width,q.vy*b.height))
  if(missile){
   poly(c,[-.27,-.74,0,-1.65+.24*sin(t*54),.27,-.74],'#ffcb27','#ff6b22',.07)
   poly(c,[-.65,-.96,-.24,-.22,.24,-.22,.65,-.96],'#ff3b24',ink,.1)
   box(c,-.37,-.81,.74,1.45,.16,'#d6e2f5',ink,.1)
   poly(c,[-.37,.35,0,1.08,.37,.35],'#ff4835',ink,.1)
  }else{
   poly(c,[-.49,-.97,0,-.31,.49,-.97],'#448dff',ink,.13)
   disc(c,0,.1,.69,'#202d46',ink,.11)
   box(c,-.58,-.04,1.16,.28,.1,'#ffd54a')
  }
  c.restore()
 }
 for(const fx of p.raceBounceEffects){
  if(!['#51a9ff','#ff3b30'].includes(fx.color))continue
  const u=unit(fx.age/.28)
  if(u>=1)continue
  mount(c,b.x+b.width*fx.x,b.y+b.height*fx.y,z*fx.scale*(.45+u))
  c.globalAlpha=1-u*u
  for(const j of [-1,1,0]){
   disc(c,.56*j,-.38-(1-Math.abs(j))*.51,.57,'#ff951f','#e73723',.07)
  }
  disc(c,0,-.33,.62,'#fff48e')
  c.restore()
 }
 admiral(c,p,x,y,z,t,b)
}
function hatch(c,p,x,y,z,t,b,h,e,spawn){
 const age=t-(spawn?.time??0),fill=unit(age),spring=sin(PI*unit((t-(e?.time??-1))/.22))
 for(const q of p.raceBouncerOrbs){
  const birth=spawn&&p.raceBouncerSequence-Number(q.id.split('-').at(-1))<spawn.batch?1-unit(age/.32):0
  const X=b.x+b.width*q.raceX,Y=b.y+b.height*q.raceY
  const a=Math.atan2(q.raceVy*b.height,q.raceVx*b.width)
  const size=z*(q.raceMiniScale||.36)
  mount(c,X,Y,size)
  c.rotate(a)
  poly(c,[-.2,-.68,-2.2-birth*3,0,-.2,.68],'#f2257677')
  c.scale(1+birth*.52,1-birth*.17)
  orb(c,'#fff2a0','#ffb32e','#f15a16')
  disc(c,-.25,-.35,.22,'#fff')
  c.restore()
 }
 const bounce=e?.surface==='vertical-wall'
 mount(c,x,y,z)
 const d=.24*spring*(bounce?-1:1)-.12*sin(PI*unit(age/.27))
 c.scale(1+d,1-d)
 pads(c,p,d);orb(c,'#ff82b2','#ff1579','#a3094f')
 broodChamber(c,p,fill)
 c.beginPath();c.ellipse(-.32,-.4,.23,.092,-.6,0,T);paint(c,'#fff8ef')
 c.restore()
}

// Hold the first pose until the stat crosses the threshold, then deploy
// the new parts over 320 ms, independent of the rendering frame rate.
function sprinter(c,p,x,y,z,t,b,e,stage){
 const strength=unit(p.raceSpeed/200)
 const a=Math.atan2(p.raceVy*b.height,p.raceVx*b.width)
 const compression=.14*sin(PI*unit((t-(e?.time??-10))/.09))
 const {second,third,pulse}=stage
 mount(c,x,y,z)
 c.rotate(a)
 const L=1.65+strength*1.85+second*1.62+third*2.23
 // Twin nozzles open on the second phase. At high speed the two jets
 // envelop a single white-hot core just behind the helmet.
 if(third>0){
  c.save();c.globalAlpha=third
  const fire=c.createLinearGradient(-L,0,0,0)
  fire.addColorStop(0,'#ff570000');fire.addColorStop(.49,'#ff6b0a');fire.addColorStop(.84,'#ffbd16')
  poly(c,[-L,0,-.42,-1.23,.63,0,-.42,1.23],fire)
  poly(c,[-L*.66,0,-.4,-.83,0,0,-.4,.83],'#fff9bd')
  c.restore()
 }
 for(const side of [-1,1]){
  c.save();c.scale(1,side)
  const jet=second*.83,extent=L*(1-.25*third)
  c.translate(-.38,jet)
  const wake=c.createLinearGradient(-extent,0,0,0)
  wake.addColorStop(0,'#006dff00');wake.addColorStop(.62,'#0ab9fa');wake.addColorStop(1,'#0968ff')
  poly(c,[-extent,0,0,-.32,0,.32],wake)
  poly(c,[-extent*.61,0,0,-.17,0,.17],'#dcffff')
  if(second>0){
   c.scale(second,second)
   // Paired swept stabilizers stay attached at the two sides of the visor.
   poly(c,[.92,-.34,-.98,1.01,-.61,.04,-.97,-.34,.1,-.44],third>.48?'#ffb820':'#0c9dee',ink,.082)
   poly(c,[.53,-.22,-.84,.79,-.55,.19],'#fff')
   box(c,-.85,-.27,.51,.39,.07,ink)
   box(c,-.94,-.18,.18,.22,.04,'#69ffff')
  }
  c.restore()
 }
 c.scale(1+strength*.1-compression,1-strength*.13+compression)
 orb(c,'#73f4ff','#0088ff','#203ba8')
 // Keep the visor recognizable throughout. The cheek guards open outwards.
 if(cos(a)<0)c.scale(1,-1)
 if(second<1){
  c.save();c.globalAlpha=1-second
  poly(c,[-.36,-.59,-1.5,-1.01,-.9,-.22,-.57,.02,.04,-.21],'#ffd834',ink,.084)
  c.restore()
 }
 if(third>0){
  c.save();c.globalAlpha=third
  for(const side of [-1,1]){
   c.save();c.scale(1,side)
   poly(c,[-.84,.12,-1.55,.68,-.61,.64,-.19,.96,.55,.78,.93,.22],'#ffb71d',ink,.07)
   poly(c,[-1.14,.55,-.23,.52,.03,.77,.62,.61,-.19,.86,-.53,.56],'#fffcaa')
   c.restore()
  }
  c.restore()
 }
 poly(c,[-.7,-.25,.84,-.38,1.04,-.11,.92,.3,.11,.43,-.37,.16],'#0e244d',ink,.078)
 poly(c,[-.25,-.125,.86,-.27,.94,-.09,.06,.06],third>.5?'white':'#a2ffff')
 disc(c,-.57,.02,.29,'#ffe049',ink,.076)
 if(pulse>0){
  c.save();c.globalAlpha=pulse
  for(const side of [-1,1]){
   c.save();c.scale(1,side)
   poly(c,[-.68,.55,-1.13,1.38,-3.1-pulse,1.72,-1.35,.93],third?'#ff8a10':'#00b5ff')
   c.restore()
  }
  c.restore()
 }
 c.restore()
}
function fault(c,p,x,y,z,t,b,e,{second,third,pulse,age}){
 const u=unit((t-(e?.time??-10))/.52)
 if(u<1){
  const X=e.contact??=x,Y=b.y+b.height*(.25+.1425*e.layerIndex)
  mount(c,X,Y,z)
  c.globalAlpha=1-smooth((u-.65)/.35)
  for(let j=-4;j<=4;j++){
   const side=j/4
   const U=u*(.89+.1*sin(j*7))
   const height=(3.1-Math.abs(j)*.33+sin(j*9)*.44)
   c.save();c.translate(side*Math.sqrt(U)*5.9,-height*4*U*(1-U))
   c.rotate(j+U*j*2.45)
   const s=(.43+.17*cos(j*4))*(1-U*.53);c.scale(s,s)
   poly(c,[-1,.3,-.6,-.7,.4,-1,.94,.24,.17,.91],'#ae183b',ink,.135)
   poly(c,[-1,.3,.4,-1,.1,.12,.17,.91],'#ffb233')
   c.restore()
  }
  c.restore()
 }
 mount(c,x,y,z)
 const burst=sin(PI*unit(u*1.65))
 // A cold stone cracks along five seams. The plates progressively
 // lift off the core, then rotate as a separate shell.
 const radius=.04+.31*second+.41*third+.22*burst+.14*pulse
 const light=.05*sin(t*9)*third
 disc(c,0,0,.94,'#a61737','#450c28',.08)
 if(second+burst>0){
  const core=.77*second+.07*third+.13*burst
  disc(c,0,0,core,'#ff7510')
  disc(c,0,0,core*(.62+.22*third+light),'#ffdb2e')
  disc(c,0,0,core*(.24+.38*third-light),'#fffee2')
 }
 c.rotate(.16*sin(t*6)+(third>0?age*1.55*third:0))
 for(let i=0;i<5;i++){
  c.save();c.rotate(T*i/5)
  c.translate(0,-radius-light)
  if(second>0){
   poly(c,[-.52,-.72,-.21,-.99,0,-.92-.23*second-.3*third,.39,-.98,.52,-.71,0,-.56],'#d21232','#560921',.075)
   poly(c,[-.32,-.83,0,-.87-.26*second-.3*third,.13,-.78,0,-.6],third>.4?'#ffdf36':'#ff7314')
  }
  c.beginPath();c.moveTo(-.54,-.75);c.quadraticCurveTo(0,-1.14,.54,-.75)
  c.lineTo(.13,-.49);c.lineTo(.27,-.35);c.lineTo(0,-.08-.22*third);c.lineTo(-.24,-.32);c.lineTo(-.11,-.5);c.closePath()
  paint(c,i===0?'#ee3b4b':'#a91130','#470f25',.068)
  poly(c,[-.43,-.73,0,-.88,.32,-.74,-.12,-.66],second>.42?'#ffa532':'#ff6165')
  c.restore()
 }
 c.restore()
}


export function installPhases(r){
 const obs=r.observe,draw=r.drawRaceOrb,expand=r.drawRaceExpansionEffects,trail=r.drawRaceTrail
 const spawn=new Map(),drains=new Map(),hit=new Map()
 const replaced=new Set(['commander','bouncer','speed','breaker','vampire'])
 r.observe=e=>{
  obs(e)
  if(e.type==='race-bouncer-spawn')spawn.set(e.fighterId,e)
  if(e.type==='race-breaker-crit'||(e.type==='race-bounce'&&['bouncer','speed'].includes(e.raceOrbId)))hit.set(e.fighterId,e)
  if(e.type==='race-bounce'&&e.raceOrbId==='vampire'){
   const last=drains.get(e.fighterId)||[]
   const event=last.at(-1)?.time===e.time?last.at(-1):{...e,charge:true}
   event.stealPercent=e.stealAfterBounce
   drains.set(e.fighterId,[...last.filter(q=>e.time-q.time<=.56&&q!==event),event])
  }
  if(e.type==='race-vampire-steal'){
   const recent=(drains.get(e.fighterId)||[]).filter(q=>e.time-q.time<=.56)
   drains.set(e.fighterId,[...recent,{...e}])
  }
 }
 r.drawRaceTrail=function(c,p,...args){
  if(!replaced.has(p.raceOrbId))return trail.call(this,c,p,...args)
 }
 r.drawRaceExpansionEffects=function(c,p,...args){
  if(p.raceOrbId!=='commander')return expand.call(this,c,p,...args)
 }
 r.drawRaceOrb=function(c,p,d,x,y,z,t,b){
  const id=p.raceOrbId,e=hit.get(p.id)
  if(!replaced.has(id)||!p.visualStage)return draw.call(this,c,p,d,x,y,z,t,b)
  const h=b.height*(.25+.1425*min(4,p.raceLayerIndex))
  c.save();c.beginPath();c.rect(b.x+4,b.y+4,b.width-8,(p.raceLayerIndex>=4?b.height:h)-6);c.clip()
  const state=p.visualStage
  state.pulse=state.level===0?0:sin(PI*unit(state.age/.32))
  if(id==='speed')sprinter(c,p,x,y,z,t,b,e,state)
  if(id==='breaker')fault(c,p,x,y,z,t,b,e,state)
  if(id==='commander')squadron(c,p,x,y,z,t,b)
  if(id==='bouncer')hatch(c,p,x,y,z,t,b,h,e,spawn.get(p.id))
  if(id==='vampire')vampire(c,p,x,y,z,t,b,h,drains.get(p.id))
  c.restore()
 }
 enhance(r)
}
