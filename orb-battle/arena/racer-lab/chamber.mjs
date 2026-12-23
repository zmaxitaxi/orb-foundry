// Secondary motion lives behind the racers, within the walls already cleared.
// Effects follow simulation time, so they pause and seek with the native run.
import {bursts} from './lineup.mjs'
import {triggers} from './foley.mjs'
const tau=2*Math.PI,sat=x=>Math.min(1,Math.max(0,x))
const groups={
 lattice:'x-squared fibonacci sylvester lucas tetration professor square-root progressive x-power super-x-power phi factorial prime integral quadratic pi centy infinity cubed double tripler multiplier 100x',
 pull:'black-hole roulette gravitator gravity magnet vampire leech parasite',
 streak:'speed unarmed flash charger speed-impact piercer needle grappler batman',
 fissure:'slammy super-slammy crusher godzilla berserker critical breaker countdown drill miner',
 echo:'duplicator twins copycat bouncer snake grower snowball sticky pancake',
 split:'reality-bomb lag rgb hacker random ying-yang all-in-one',
 orbit:'orbital whirlwind trifecta boomerang sawblade scissor',
 blast:'hydrogen-bomb tsar-bomb antimatter-bomb time-bomb reactor meteor mines',
 target:'architect shrapnel commander ricochet lazer draftmaster turret sniper',
 nature:'tree rain artists poison jackpot'
}
const scene=new Map()
for(const [kind,list] of Object.entries(groups))list.split(' ').forEach((id,i)=>scene.set(id,[kind,i]))
export const styles=scene
function path(c,col,w,...v){
 c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function circle(c,x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
}
function wash(c,x,y,w,h,col,strength){
 const g=c.createRadialGradient(x,y,0,x,y,Math.max(w*.69,h))
 g.addColorStop(0,col);g.addColorStop(1,'#100e24')
 c.globalAlpha=strength;c.fillStyle=g;c.fillRect(0,0,w,h);c.globalAlpha=1
}
export function chamber(r){
 const active=new Map(),seen=new Map()
 const native=r.drawRaceOrb.bind(r),observe=r.observe
 r.observe=e=>{
  observe(e)
  const k=e.fighterId,id=e.raceOrbId||e.raceAbilityIds?.[0]||seen.get(k)?.id
  if(!k||!scene.has(id))return
  const old=active.get(k)
  const big=/explosion|detonation|giant|midnight|teleport-in|black-hole-start|reality-shift|roulette-absorb|rage$|jackpot$|storm-strike|glitch-start|shockwave|reactor-hit|roots-start/.test(e.type)
  if(!big&&!triggers(id,e)&&e.type!=='race-layer-break')return
  if(!big&&old&&e.time-old.time<(old.big?1.12:.36))return
  if(old&&old.big&&big&&e.time-old.time<.28)return
  active.set(k,{time:e.time,big,type:e.type,at:seen.get(k)})
 }
 r.drawRaceOrb=(c,p,d,x,y,z,t,b)=>{
  const id=p.raceOrbId,v=bursts.has(id)&&scene.get(id),k=p.id,e=active.get(k)
  seen.set(k,{x:x-b.x,y:y-b.y,id})
  if(v&&!p.raceFinishExploded&&p.raceLayerIndex<4&&z>0){
   const age=e?t-e.time:50
   const field=(id==='black-hole'&&p.raceBlackHoleActive)||(id==='time-bomb'&&p.raceTimeBombFreezeActive)||(id==='berserker'&&p.raceBerserkerRageActive)||(id==='meteor'&&p.raceMeteorGiantProjectiles?.length)
   if(age<(e?.big?1.16:.49)||field||id==='orbital'||id==='whirlwind'){
    c.save();c.translate(b.x,b.y)
    const h=b.height*(.25+.1425*p.raceLayerIndex),w=b.width
    c.beginPath();c.rect(4,4,w-8,h-5);c.clip()
    c.lineJoin='round';c.lineCap='round'
    const [kind,i]=v,ox=x-b.x,oy=y-b.y,ax=e?.at?.x??ox,ay=e?.at?.y??oy
    const f=sat(age/(e?.big?1.16:.49)),power=field?1:Math.sin(Math.PI*f)**.75
    const hue=d.color
    if(kind==='pull'){
     const dark=(id==='black-hole'||id==='roulette')&&(field||e?.big)
     if(dark)wash(c,ox,oy,w,h,id==='roulette'?'#9f1664':'#40216f',power*.93)
     c.translate(ox,oy);c.globalAlpha=power*(dark?.87:.54)
     const n=dark?22:9
     for(let j=0;j<n;j++){
      const a=j*2.4+t*(i%2?-.73:.73),u=(j*.618+t*(.84+i*.045))%1
      const dist=z+(1-u)**2*w*.65
      c.save();c.rotate(a);c.translate(dist,0);c.rotate(-.2-u*.8)
      path(c,dark?(j%3?'#cca0ff':'#fff'):hue,2+j%3,0,0,(dark?42:25)*(1-u)+4,0);c.restore()
     }
    }else if(kind==='blast'||field){
     const ice=id==='time-bomb',react=id==='reactor',hot=id==='meteor'||id==='berserker'
     const col=ice?'#217ec4':react?'#164785':hot?'#ba3517':'#713368'
     const lit=ice?'#a8f8ff':react?'#63efff':hot?'#ffb52a':'#ff97c4'
     if(e?.big||field)wash(c,ox,oy,w,h,col,.93*power)
     c.translate(ax,ay);c.globalAlpha=power
     if(ice){
      for(let j=0;j<12;j++){c.rotate(tau/12);path(c,lit,3,z,0,z+64,-8,z+100,8,z+175,0);path(c,'#fff',1.8,z+64,-8,z+92,-32)}
     }else if(hot){
      for(let j=0;j<26;j++){
       let a=(j*.618+t*1.3)%1,u=(j*117)%w-ax,bottom=h-ay
       path(c,field?lit:'#ff7026',2+j%3,u,bottom-a*h,u+6,bottom-a*h+7+20*a)
      }
     }else{
      for(let j=0;j<16;j++){
       c.rotate(tau/16);const dist=z+(w*.56)*Math.sqrt(f)*(.55+.45*(j%2))
       path(c,e?.big?lit:hue,2.5+j%3,dist*.79,0,dist,0)
      }
     }
    }else if(kind==='split'){
     if(e?.big)wash(c,ox,oy,w,h,'#402368',.85*power)
     c.globalAlpha=power*.74
     for(let j=0;j<9;j++){
      const a=(j*3.71+i)%1*h,u=(j%2?1:-1)*(w*f*.85),l=(37*j+63)%141
      const xx=j%2?u:w+u
      path(c,['#17bddd','#ff4093','#7554e9'][j%3],3+j%4,xx-l,a,xx+l,a)
     }
    }else if(kind==='lattice'){
     const n=[4,5,6,8,3,5,4,7,4,8,5,6,7,3,4,6,5,8,6,4,3,5,10][i]
     c.translate(ax,ay);c.rotate(Math.PI/n+t*.18);c.globalAlpha=.51*power
     const a=z*(1+f*1.85)
     for(let j=0;j<n;j++){
      c.rotate(tau/n)
      path(c,hue,2.7,a,-a*Math.tan(Math.PI/n)*.72,a,a*Math.tan(Math.PI/n)*.72)
      if(i%2)circle(c,a+9,0,2.7,hue)
     }
    }else if(kind==='streak'){
     c.translate(ox,oy);c.rotate(Math.atan2(p.raceVy||0,p.raceVx||.001))
     c.globalAlpha=.48*power
     for(let j=-2;j<=2;j++)path(c,hue,2+(2-Math.abs(j)), -z*1.4,j*z*.56,-z*(3+i*.16+f*3-Math.abs(j)),j*z*.68)
    }else if(kind==='fissure'){
     c.globalAlpha=power;c.translate(ax,h)
     for(let side of [-1,1]){
      c.save();c.scale(side,1)
      const l=(1-(1-f)**3)*(95+i*10)
      path(c,hue,4,0,0,l*.34,-5,l*.43,-22,l*.48,-5,l,-2)
      for(let j=0;j<4;j++){c.fillStyle=hue;c.fillRect(l*(.55+j*.22),-(19+j*11)*power,7,5)}
      c.restore()
     }
    }else if(kind==='echo'){
     c.translate(ax,ay);c.globalAlpha=.54*power
     for(const side of [-1,1]){
      c.beginPath();c.arc(side*f*(z*1.55),-power*z*.39,z*(.92-f*.35),0,tau)
      c.strokeStyle=hue;c.lineWidth=3;c.stroke()
     }
    }else if(kind==='orbit'){
     const wind=id==='whirlwind',orbit=id==='orbital'
     c.translate(ox,oy);c.rotate(wind?p.raceWhirlwindRotation:t*3)
     c.globalAlpha=(wind||orbit)?.48:.63*power
     const n=wind?3:orbit?2:3+i%3
     for(let j=0;j<n;j++){
      c.rotate(tau/n);c.beginPath()
      c.arc(0,0,z*(wind?2.42:orbit?2.83:1.2+3.2*f),-.82,0)
      c.lineWidth=wind?3:2.4;c.strokeStyle=wind?'#24829a':hue;c.stroke()
     }
    }else if(kind==='target'){
     c.globalAlpha=power*.68;c.translate(ax,h);const l=24+(1-f)*48
     for(const side of [-1,1])path(c,hue,3,l*side,-3,l*side,-19,(l-14)*side,-19)
    }else{
     c.globalAlpha=power*.6
     for(let j=0;j<6;j++)circle(c,ax+Math.cos(j*2.4)*f*95,h-(22+8*j)*power,2.7+i*.4,hue)
    }
    c.restore()
   }
  }
  native(c,p,d,x,y,z,t,b)
 }
}
