import assert from 'node:assert/strict'
import {prepare,pull,crush,swing,aimSling,drawField,chargeTicks} from './kinetics.mjs'
import {pose} from './setpieces.mjs'
const close=(a,b)=>assert(Math.abs(a-b)<1e-6)
for(const f of [pull,crush,swing]){
 close(f({}),1)
 assert(f({cleanHits:1000})>f({cleanHits:999}))
}
for(const name of ['Chime','Poles','Crash']){
 for(const hits of [0,1,5,12,20,60]){
  const p={name,cleanHits:hits,team:0},s={showcase:true,zones:[]}
  const z={p,design:name,sign:1,center:{x:760,y:694},o:{x:110,y:155},a:0,born:0,start:27,end:182}
  assert.equal(prepare(s,z),true)
  if(name==='Crash'){assert.equal(z.level,4);close(z.d,10*crush(p))}
  const t={x:550,y:170,vx:0,vy:0}
  if(name==='Poles'){
   drawField(z,t,[]);assert(t.vx<0)
   close(-t.vx,pull(p)*1750*(1-Math.hypot(440,15)/1150)*440/Math.hypot(440,15)/120)
  }
  for(let n=0;n<z.end;n++){
   if(name==='Poles')aimSling(z,t,n)
   pose(z,n)
   if(name==='Poles'){
    assert.equal(z.parts.length,1)
    assert.equal(z.parts[0].live,n>=z.start+chargeTicks)
   }
   if(name==='Chime'){
    assert.equal(z.parts.length,6)
    for(const i of [1,3,5]){
     const {b}=z.parts[i],pivot=z.parts[i-1].b
     assert(!z.parts[i-1].live)
     close(Math.hypot(b.x-pivot.x,b.y),z.length)
     if(i>1)assert(b.x-z.parts[i-2].b.x>100)
    }
   }
  }
 }
}
console.log('Passed fixed ram burst, damage, bell spacing, cable length, pull force, shot timing and uncapped scaling')
