import assert from 'node:assert/strict'
import {series,tick} from './series.mjs'
import {specialistNames,traitName,traitFactor} from './specialists.mjs'
import {colors} from './heraldry.mjs'
import {onRail} from './track.mjs'
const names=Object.keys(colors)
assert.equal(names.length,54)
assert.equal(new Set(specialistNames).size,16)
const pair=(a,b,seed,mode=true)=>series({teams:[a,b].map(name=>[{name,hp:350,radius:54}]),inset:0,impact:true,signature:true,seed,specialists:mode})
let releases=0,cars=0,traits=0
for(const [i,name] of names.entries()){
 const m=pair(name,name==='Mason'?'Foil':name==='Scope'?'Ember':'Mason',40+i)
 const [p]=m.s.balls
 assert.equal(p.specialist,specialistNames.includes(name))
 if(p.specialist){assert(traitName(p)&&traitFactor(p)>1);traits++}
 while(!m.over&&m.tick<18000){
  tick(m)
  if(m.s.release){
   assert(!m.s.finale)
   assert(m.s.release.struck&&m.s.n-m.s.release.struck<=70)
   releases++
  }
  if(name==='Toot')for(const z of m.s.zones)if(z.p===p&&z.design==='Toot'&&!z.retired){
   const engine=z.parts.find(q=>q.skin==='engine')
   if(!engine)continue
   const q=onRail(p.track,p.track.at(-1).at-102)
   assert(Math.hypot(q.x-engine.b.x,q.y-engine.b.y)<.001)
   cars++
  }
 }
 assert(m.over)
 if(p.specialist)assert.equal(p.ultimates,0)
 else assert(p.ultimates>0,name)
}
assert(cars>100&&traits===16&&releases>100)
const original=pair('Foil','Halo',91,false)
while(!original.over&&original.tick<18000)tick(original)
assert(original.s.balls.every(p=>!p.specialist&&p.ultimates>0))
console.log('54 fighters, 16 passive kits, all-ultimate fallback,',cars,'train samples and',releases,'recovery ticks verified')
