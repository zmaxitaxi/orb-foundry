import assert from 'node:assert/strict'
import {race,raceTick,racers} from './race.mjs'
import {profileRun,raceSamples,duelStats} from './analysis.mjs'

const names=Object.keys(racers)
let tests=0
for(const course of ['Sprint','Classic','Marathon','Custom']){
 const config={course:course==='Custom'?'Classic':course,layers:course==='Custom'?[2,75,145,491,650,900,5000,999999]:null}
 for(const seed of [0,44,4294967295]){
  const times=raceSamples(config,seed)
  for(const [i,name] of names.entries()){
   const run=profileRun({...config,seed},name,0,true)
   assert.equal(run.ticks,times[i][0])
   const test=race({...config,seed,names:[name]})
   assert.equal(run.points.at(-1)[3],test.walls.reduce((a,b)=>a+b,0))
   assert.equal(run.points.at(-1)[2],test.walls.length)
   for(const offset of [1,5,9]){
    const j=(i+offset)%names.length
    const ref=race({...config,seed,names:[name,names[j]]})
    while(!ref.over)raceTick(ref)
    const [a,b]=[times[i][0],times[j][1]]
    assert.equal(ref.tick,Math.min(a,b))
    assert.equal(ref.winner,a===b?-1:a<b?0:1)
    tests++
   }
  }
 }
}
const draws=duelStats([{seed:1,times:[[1,3],[3,2]]}],0,1)
assert.equal(draws.wins,1)
assert.equal(draws.draws,1)
assert.equal(draws.rate,.5)
assert.equal(draws.closest.gap,0)
console.log(tests,'paired races match solo estimates to the tick, including custom layers.')
