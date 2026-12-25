import {attackGrowth} from './signature-tuning.mjs'
import assert from 'node:assert/strict'
import {series,tick} from './series.mjs'
import {fighterStat} from './broadcast.mjs'
import {colors} from './heraldry.mjs'
import {windup,sunExtension} from './signature.mjs'
import {castDelay} from './fight.mjs'

const names=Object.keys(colors)
const shapes=new Set()
for(const [i,name] of names.entries()){
 const m=series({teams:[name,names[(i+15)%54]].map(name=>[{name,radius:54,hp:350}]),signature:true,impact:true,seed:i+90,inset:0})
 const p=m.s.balls[0],labels=new Set()
 for(const rank of [0,1,4,15,50]){
  if(rank>2)assert(attackGrowth(name,rank+1)>attackGrowth(name,rank))
  assert(castDelay({...p,rank,cleanHits:rank},m.s)>castDelay({...p,rank:rank+1,cleanHits:rank+1},m.s))
  if(name==='Zenith'){
   const w={length:300,age:54}
   windup({...p,rank},w,1)
   assert.equal(w.length,300+sunExtension({rank}))
  }
 }
 while(!m.over&&m.tick<18000){
  tick(m)
  const label=fighterStat(p,m.s)
  assert(!/NaN|undefined|Infinity|Cooldown|^Casts|px|rpm|\/min/.test(label),name+' '+label)
  labels.add(label)
  if(name==='Wisp')for(const z of m.s.zones)if(z.design===name)for(const part of z.parts)if(part.live)shapes.add(part.skin)
 }
 assert(m.over&&labels.size>=2,name+' '+[...labels])
}
assert.deepEqual(shapes,new Set(['wing','pixieStar','spark']))
console.log('54 evolving stats, uncapped cast progression, solar return reach and three Fairy hitbox patterns passed')

import {recordContact,haste,solarBolts,volley} from './growth.mjs'
import {nextSize} from './setpieces.mjs'
const p={name:'Grove'},s={signature:true}
recordContact(s,p,false)
assert.equal(haste(p),1)
s.finale={p,struck:30};s.n=30
recordContact(s,p,true)
assert.equal(volley(p),1)
assert.equal(haste(p),1)
s.finale=null
for(let i=0;i<4;i++)recordContact(s,p,true)
assert.equal(volley(p),2)
assert.equal(solarBolts({bladeHits:6}),3)
const fairy={name:'Wisp',spec:{style:'form'},casts:55}
assert.equal(nextSize(fairy),3)
recordContact(s,fairy,true)
assert.equal(nextSize(fairy),4)
assert(nextSize({...fairy,cleanHits:10000})>nextSize({...fairy,cleanHits:100}))
