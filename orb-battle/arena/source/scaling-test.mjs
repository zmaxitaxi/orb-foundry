import assert from 'node:assert/strict'
import {series,tick} from './series.mjs'
import {construct,pose} from './setpieces.mjs'
import {castDelay,HZ} from './fight.mjs'
import {fighterStat} from './broadcast.mjs'
import {pieces,cycles} from './scaling.mjs'
import {windup,followThrough} from './signature.mjs'
import {stance} from './action.mjs'
import {colors} from './heraldry.mjs'
function pair(name){
 const m=series({teams:[name,'Mist'].map(name=>[{name,radius:54,hp:350}]),specialists:true,impact:true,signature:true,seed:3,inset:0})
 const s=m.s,[p,t]=s.balls
 return {m,s,p,t,stat:()=>fighterStat(p,s),value:()=>Number(fighterStat(p,s).match(/[\d.]+/)[0])}
}
const tags={Pip:'apple',Buzz:'wasp',Bloom:'petal',Stack:'domino',Doze:'sheep',Bang:'note',Cinder:'lava',Drift:'flake',Skitter:'claw',Tilt:'pinball',Dune:'digger'}
let poses=0
for(const name of Object.keys(colors)){
 const {m,s,p,t,stat,value}=pair(name)
 const initial=stat()
 assert(!/×|%|Hits|Casts|NaN|undefined/.test(initial)&&/\d/.test(initial),name)
 // Advancing the clock alone and missing a cast must not buy an upgrade.
 s.n+=720;p.casts+=3
 assert.equal(stat(),initial)
 if(cycles[name]||name==='Scope'){
  for(const cleanHits of [0,3,9,40,200]){
   p.cleanHits=p.rank=cleanHits
   const timer=name==='Scope'?Math.min(castDelay(p,s),Math.round(108/(1+p.rank/16))):castDelay(p,s)
   assert(Math.abs(value()-Math.round(timer)/HZ)<.00501)
  }
  assert(value()<parseFloat(initial.split(' ').at(-1)))
 }
 if(pieces[name]||['Zip','Prism','Flare','Vortex','Arc','Fold'].includes(name)){
  for(const hits of [0,1,4,12,31])for(const variant of [0,1,2]){
   p.cleanHits=hits;p.casts=variant+1
   assert(construct(s,p,t,name,t))
   const z=s.zones.at(-1)
   pose(z,z.start+.5*(z.end-z.start))
   const parts=z.parts.filter(q=>q.live)
   const amount=value()
   if(tags[name])assert.equal(parts.filter(q=>q.skin===tags[name]).length,amount,name)
   if(['Hiss','Wisp'].includes(name))assert.equal(parts.length,amount)
   if(name==='Prism'){
    assert.equal(parts.length,5)
    assert.equal(z.end-z.start,300)
    assert.equal(z.d,amount)
    assert(castDelay(p,s)>z.end-z.born)
    const axes=parts.map(({b,c})=>Math.atan2(c.y-b.y,c.x-b.x))
    assert(Math.abs(Math.cos(axes[0]-axes[4])-Math.cos(1.82))<1e-6)
    for(const {c} of parts)assert(Math.min(c.x,c.y,900-c.x,900-c.y)<1e-5)
   }
   if(name==='Toad'){
    const y=z.o.y
    for(let i=0;i<amount;i++){
     const q=(i+.5)/amount
     pose(z,z.start+q*(z.end-z.start)/1.32)
     assert(Math.abs(z.parts[0].b.y-(y+(z.center.y-y)*q-113))<1e-6)
    }
   }
   if(name==='Zip'){
    assert.equal(z.level,76)
    const center={...z.center}
    for(const n of [z.start,z.start+100,z.end-20]){
     pose(z,n)
     assert.deepEqual(z.parts[0].b,center)
    }
    assert(Math.hypot(center.x-t.x,center.y-t.y)>t.r+76)
   }
   if(name==='Vortex')assert(Math.abs(amount*108-2*parts[0].w)<.55)
   if(name==='Flare'){
    pose(z,z.start+.535*(z.end-z.start))
    assert(Math.abs(amount*108-2*z.parts[0].w)<.55)
   }
   if(name==='Arc'){
    const l=parts[0],r=parts[5*19]
    assert(Math.abs(amount*108-Math.hypot(l.b.x-r.b.x,l.b.y-r.b.y)-l.w-r.w)<.55)
   }
   if(name==='Fold'){
    assert.equal(z.end-z.start,155)
    const arrival=z.start+125
    pose(z,arrival)
    const atGoal=()=>Math.hypot(z.parts[0].b.x-z.center.x,z.parts[0].b.y-z.center.y)<1e-9
    assert(atGoal());pose(z,arrival-1);assert(!atGoal())
   }
   poses++
  }
 }
 if(['Knuckle','Thud','Tether'].includes(name)){
  for(let i=0;i<12;i++){
   p.weight=p.chain=p.bladeHits=i
   const w=stance(p,t,s.n,true)
   windup(p,w,1)
   if(name==='Tether')assert(Math.abs(w.length-108*value())<.55)
   else assert.equal(w.d,value())
  }
 }
 if(name==='Dusk'||name==='Butter'){
  for(let i=0;i<12;i++){
   const predicted=value()
   followThrough(s,p,t,t,{heal:(_,b,d)=>assert.equal(predicted,d)})
   if(name==='Butter'){
    assert.equal(t.vy,-940)
    assert.equal(value(),predicted+1)
    const w=stance(p,t,s.n,true)
    windup(p,w,0);assert.equal(w.d,value())
   }
  }
 }
 if(name==='Knuckle'){
  p.chain=5;p.lastJab=s.n-164
  tick(m)
  assert.equal(stat(),'Damage: 8')
 }
}
console.log('Passed',poses,'attack poses, clock isolation, combo expiry, healing, launch, melee and cast timers')
