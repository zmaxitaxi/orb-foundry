import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sim,stepSimulation} from './common.mjs'
import {raceCall,verifyRaceCall} from './race-call.mjs'
import {raceCandidate} from './plan.mjs'
import {stages,phase,ringSpeed,inheritShare,criticalShare,growthImpact,drainStep,jetGain} from '../../orb-battle/arena/racer-lab/phases.mjs'
import {composedRaceDamage} from '../../orb-battle/arena/racer-lab/legacy/simulation.js'
const courses=JSON.parse(readFileSync(new URL('./phase-courses.json',import.meta.url)))
for(const row of courses)assert(raceCandidate(row,row[3]),'Unplayable course '+row)
const ids=Object.keys(stages)
assert.equal(ids.length,9)
for(const id of ids){
 const {stat,levels}=stages[id]
 for(const [i,value] of [0,...levels].entries())assert.equal(phase({raceOrbId:id,[stat]:value}),i)
 const args=[id,id==='bouncer'?'commander':'bouncer']
 const {voice,spans}=raceCall(args)
 assert.throws(()=>raceCall(args,()=>Buffer.alloc(100)))
 const stereo=Int16Array.from({length:voice.length*2},(_,i)=>voice[i>>1]*32767)
 verifyRaceCall(args,stereo)
 for(const [start,end] of spans)assert.throws(()=>verifyRaceCall(args,stereo.slice().fill(0,4*start,4*end)))
}
assert.throws(()=>raceCall(['unknown','speed']))
function replay(a,b,walls,seed,check=true){
 const m=sim(a,b,walls,seed),events=[],ids=new Set(),last=new Map()
 let n=0
 while(!m.finished&&++n<=6000){
  stepSimulation(m,1/120)
  for(const e of m.events.splice(0)){
   const p=m.fighters.find(f=>f.id===e.fighterId)
   if(e.type==='race-phase'){
    assert.equal(e.level,phase(p)+1)
    events.push([e.raceOrbId,e.level,n])
   }
   if(e.type==='race-bouncer-spawn'){
    assert(!ids.has(e.orbId));ids.add(e.orbId)
    assert.equal(e.batch,n<720?1:n<1320?2:3)
    if(e.slot)assert.equal(e.lifetimeBounces,4)
   }
   if(e.type==='race-commander-missile')assert.equal(e.count,1+phase(p))
   if(e.type==='race-sawblade-fire'){
    const before=last.get(p.id)||0
    assert.equal(p.raceBounces-before,e.count<=4?4:e.count<=10?3:2)
    last.set(p.id,p.raceBounces)
   }
   if(e.type==='race-duplicate'&&p?.raceOrbId==='duplicator'){
    assert(p.raceDuplicateOrbs.at(-1).raceDamage>=1+Math.floor(p.raceDamage*inheritShare(p)))
   }
   if(e.type==='race-bounce'&&p?.raceOrbId==='vampire'){
    assert.equal(e.stealAfterBounce,p.raceVampireStealPercent)
   }
  }
 }
 assert(m.finished)
 for(const p of m.fighters){
  assert([p.raceX,p.raceY,p.raceDamage,...p.raceLayerHealth].every(Number.isFinite))
  if(check&&stages[p.raceOrbId]){
   assert.deepEqual(events.filter(([id])=>id===p.raceOrbId).map(e=>e[1]),[2,3])
   if(p.raceOrbId==='orbital')assert.equal(ringSpeed(p),6)
   if(p.raceOrbId==='speed')assert.equal(jetGain(p),1.5)
   if(p.raceOrbId==='vampire')assert.equal(drainStep(p),.02)
   if(p.raceOrbId==='breaker')assert.equal(criticalShare(p),.75)
   if(p.raceOrbId==='grower')assert.equal(composedRaceDamage(p),Math.round(p.raceDamage*growthImpact(p)))
  }
 }
 return [n,events,m.fighters.map(p=>p.raceLayerHealth.at(-1))]
}
for(const [a,b,walls,seed] of [...courses,['orbital','speed',[500,1200,3000,8000],1]]){
 assert.deepEqual(replay(a,b,walls,seed),replay(a,b,walls,seed))
}
const remaining=[]
for(let seed=1;seed<=20;seed++)for(const pair of [['commander','bouncer'],['bouncer','commander']]){
 const [,,hp]=replay(...pair,[50,250,500,2000],seed)
 remaining.push(Math.max(...hp))
}
assert(Math.max(...remaining)<250)
console.log('40 mirrored finishes, remaining HP',Math.min(...remaining),Math.max(...remaining))
console.log('All nine phases, course replay, voice and missing audio tests passed')
