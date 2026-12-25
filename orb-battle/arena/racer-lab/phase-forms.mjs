import {stages,phase} from './phases.mjs'
const {min,max,sin,cos,PI}=Math,T=PI*2,ink='#161329'
const unit=v=>max(0,min(1,v)),ease=v=>unit(v)**2*(3-2*unit(v))
function paint(c,f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
function disc(c,x,y,r,f,s,w){c.beginPath();c.arc(x,y,r,0,T);paint(c,f,s,w)}
function poly(c,a,f,s,w){c.beginPath();for(let j=0;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);c.closePath();paint(c,f,s,w)}
function mount(c,x,y,z){c.save();c.translate(x,y);c.scale(z,z);c.lineJoin='round';c.lineCap='round'}
import {charge,release} from './phase-power.mjs'
function core(c,s){
 const {second:a,third:d,age}=s
 if(a===0)return
 // The simulator packs later orbiters into the same ring. Never add a
 // second ring of projectiles. Transform the central planet instead.
 c.save();c.globalAlpha=a
 disc(c,0,0,.97,'#16294f',ink,.08)
 disc(c,0,0,.81,d>.5?'#ff9839':'#04b9dc')
 c.save();c.rotate(-.49)
 c.beginPath();c.ellipse(0,0,1.66,.33,0,0,T);paint(c,null,ink,.28);paint(c,null,d>.5?'#ffd941':'#8bf8ff',.15)
 c.restore()
 if(d>0){
  c.save();c.rotate(age*1.5*d);c.scale(d,d)
  for(let j=0;j<6;j++){c.rotate(T/6);poly(c,[-.33,-.58,0,-1.33,.33,-.58],'#ffd32c',ink,.062)}
  disc(c,0,0,.69,'#ffe244');disc(c,0,0,.44,'#fffedd')
  c.restore()
 }
 c.restore()
}
import {mother as brood,turbine as cutter} from './phase-actors.mjs'
function leaf(c,x,y,ang,f,size){
 mount(c,x,y,size);c.rotate(ang)
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.48,-.12,0,-.84)
 c.quadraticCurveTo(-.51,-.37,0,0);paint(c,f,'#164c30',.05)
 c.restore()
}
function plant(c,s,t){
 const {second:a,third:d}=s
 const g=c.createRadialGradient(-.28,-.45,0,0,0,1)
 g.addColorStop(0,'#f7ffa7');g.addColorStop(1,'#9ce732')
 disc(c,0,0,.975,g,'#124529',.048)
 c.save();c.rotate(.04*sin(4*t))
 c.beginPath();c.ellipse(0,.23*a,.22,.32,-.45,0,T);paint(c,'#85441f','#422812',.047)
 c.beginPath();c.ellipse(-.07,.23*a-.12,.065,.12,-.45,0,T);paint(c,'#ffd476')
 if(a>0){
  c.save();c.scale(a,a)
  c.beginPath();c.moveTo(0,.27);c.quadraticCurveTo(-.1,-.01,0,-.32);paint(c,null,'#195531',.085)
  leaf(c,-.02,-.01,-1.06,'#2caa4e',.81)
  leaf(c,-.03,-.12,.96,'#0c8854',.81)
  if(d>0){
   mount(c,0,-.35,d)
   c.rotate(.2*sin(3*t))
   for(let i=0;i<7;i++){
    c.rotate(T/7)
    c.beginPath();c.ellipse(0,-.28,.125,.18,0,0,T);paint(c,'#ffce19','#a55414',.024)
   }
   disc(c,0,0,.2,'#6a3515','#ffef72',.035)
   c.restore()
  }
  c.restore()
 }
 c.restore()
}
export function enhance(r){
 const draw=r.drawRaceOrb,states=new Map()
 r.drawRaceOrb=function(c,p,d,x,y,z,t,b){
  const id=p.raceOrbId
  if(!stages[id]||p.raceFinishExploded||!p.raceLayerHealth)return draw.call(this,c,p,d,x,y,z,t,b)
  const level=phase(p)
  let s=states.get(p.id)
  if(!s||s.level!==level||s.start>t){
   s={level,start:t,firstX:x};states.set(p.id,s)
  }
  s.age=t-s.start
  const u=ease((s.age-.15)/.18)
  s.second=level===2?1:level===1?u:0;s.third=level===2?u:0
  const h=p.raceLayerIndex>=4?b.height:b.height*(.25+.1425*p.raceLayerIndex)
  charge(c,x,y,z,b,h,s,t,id)
  if(id!=='grower')draw.call(this,c,{...p,visualStage:s},d,x,y,z,t,b)
  c.save();c.beginPath();c.rect(b.x+5,b.y+5,b.width-10,h-9);c.clip()
  mount(c,x,y,z)
  if(id==='orbital')core(c,s)
  if(id==='duplicator')brood(c,s)
  if(id==='sawblade')cutter(c,s,t)
  if(id==='grower')plant(c,s,t)
  c.restore()
  release(c,x,y,z,s,t,id)
  c.restore()
 }
}
// The new silhouette follows the existing beat of the wings. The steal
// stream and its exact bead count continue to come from the original pass.
export function wing(c,p,flap){
 const {second:a,third:d}=p.visualStage
 c.scale((.68+.47*flap)*(.8+.26*a+.21*d),.82+.16*a+.19*d)
 c.beginPath();c.moveTo(0,0)
 c.quadraticCurveTo(.78,-1.27,2.07+.18*d,-.95-.22*d)
 c.quadraticCurveTo(1.61,-.64,1.81,.01)
 c.quadraticCurveTo(1.24,-.17,1.13,.4)
 c.quadraticCurveTo(.58,.12,.08,.6)
 c.closePath();paint(c,'#260e29',d>.5?'#eaaa20':'#b8174b',.076)
 if(a>0){
  c.globalAlpha=a
  c.beginPath();c.moveTo(.36,-.12);c.quadraticCurveTo(.98,-.81,1.77,-.79)
  c.quadraticCurveTo(1.56,-.61,1.6,-.24);c.quadraticCurveTo(1.2,-.39,1.08,.13)
  c.lineTo(.36,-.12);paint(c,d>.6?'#ff423c':'#bc1240')
 }
}
export function vampireCrest(c,p){
 const d=p.visualStage.third
 if(d<=0)return
 mount(c,0,-.67,d)
 poly(c,[-.62,.01,-.74,-.63,-.29,-.36,0,-.94,.29,-.36,.74,-.63,.62,.01],'#ffcc39','#541029',.079)
 poly(c,[0,-.59,-.14,-.34,0,-.14,.14,-.34],'#d0003b')
 c.restore()
}
// Compression is taken from the existing parent bounce deformation.
// Side pads unfold first, then become visible coil springs.
export function pads(c,p,squash){
 const {second:a,third:d}=p.visualStage
 if(a<=0)return
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  const end=.81+a*.32+d*(.53-squash)
  if(d>0){
   c.beginPath();c.moveTo(.72,0)
   for(let j=1;j<=5;j++)c.lineTo(.72+(end-.72)*j/5,(j%2?.23:-.23)*d)
   paint(c,null,ink,.16);paint(c,null,'#ffb914',.087)
  }
  c.translate(end,0);c.scale(a,a)
  c.beginPath();c.ellipse(0,0,.24,.56,0,0,T)
  paint(c,d>.55?'#ffbc32':'#ff8ccf','#650933',.089)
  c.beginPath();c.ellipse(.05,-.19,.073,.18,0,0,T);paint(c,'#fffbd6')
  c.restore()
 }
}
