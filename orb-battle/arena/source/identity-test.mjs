import assert from 'node:assert/strict'
import {colors} from './heraldry.mjs'
import {loadouts} from './loadout.mjs'
import {series,tick} from './series.mjs'
import {displayName} from './display-names.mjs'
import {castDelay} from './fight.mjs'

const ids=Object.values(loadouts).flat()
assert.equal(ids.length,54)
assert.deepEqual(Object.keys(colors).sort(),ids.slice().sort())
assert.equal(new Set(ids.map(n=>colors[n].join())).size,54)
assert.equal(displayName('Fold'),'Paper')
for(const [i,name] of ids.entries()){
 const other=ids[(i+17)%54]
 const match=series({teams:[name,other].map(n=>[{name:n,radius:54,hp:430}]),signature:true,impact:true,seed:i+401,inset:0})
 const p=match.s.balls[0]
 assert.equal(p.c,colors[name][3])
 let maxRank=0
 while(!match.over&&match.tick<18000){
  tick(match)
  for(const orb of match.s.balls){
   assert(Number.isFinite(orb.x+orb.y+orb.power+orb.hp),name)
   maxRank=Math.max(maxRank,orb.rank)
   if(orb.spec.cd>0)assert(castDelay(orb,match.s)>0)
  }
 }
 assert(match.over&&maxRank>2,name)
 for(const orb of match.s.balls)assert.equal(orb.ultimates,match.events.filter(e=>e.kind==='ultimate'&&e.i===orb.i).length,name)
}
console.log('54 palettes, stable Paper alias, progression beyond rank two, positive cooldowns and ultimate counts verified')
