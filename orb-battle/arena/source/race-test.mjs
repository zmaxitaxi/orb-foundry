import assert from 'node:assert/strict'
import {race,raceTick,racers,goals} from './race.mjs'
import {raceSound} from './raceaudio.mjs'
const names=Object.keys(racers)
function run(a,b,seed,course){
 const m=race({names:[a,b],course,seed})
 while(!m.over&&m.tick<12000)raceTick(m)
 assert(m.over)
 assert(m.lanes.some(l=>l.crossed&&l.level===m.walls.length))
 assert(m.lanes.every(l=>l.hp>=0&&l.balls.every(b=>Number.isFinite(b.power+b.x+b.y))))
 assert.equal(m.walls.at(-1),goals[course])
 return m
}
for(const course of Object.keys(goals)){
 const win=names.map(()=>0)
 let count=0,draw=0,time=0
 for(const [i,a] of names.entries())for(const [j,b] of names.entries())if(i!==j){
  for(let seed=1;seed<=6;seed++){
   const m=run(a,b,seed*104729+103*i+17*j,course)
   if(m.winner<0)draw++
   else win[m.winner?j:i]++
   time+=m.tick;count++
  }
 }
 console.log(course,count,draw,'draws',Math.round(time/count/120)+'s',names.map((n,i)=>n+':'+Math.round(win[i]*100/132)).join(' '))
}
for(const a of names){
 const m=run(a,'Golden Ratio',15,'Classic')
 assert.deepEqual(m.events,run(a,'Golden Ratio',15,'Classic').events)
 for(const kind of new Set(m.events.map(e=>e.kind))){
  const samples=raceSound(m.events.find(e=>e.kind===kind))
  assert(samples.every(c=>c.every(Number.isFinite)&&c.some(x=>x>.001)))
 }
}

// Golden Ratio keeps full precision between contacts. Fibonacci starts 1,1.
const expected={Fibonacci:[1,1,2,3,5,8,13],'Golden Ratio':[1,2,3,4,7,11,18],Square:[1,4,16,64,256],Factorial:[1,2,6,24,120]}
for(const [name,values] of Object.entries(expected)){
 const m=run(name,'Bolt',44,'Classic')
 assert.deepEqual(m.events.filter(e=>e.i===0&&['hit','break'].includes(e.kind)).slice(0,values.length).map(e=>e.value),values)
 const wide=race({...m.config,wide:true})
 while(!wide.over)raceTick(wide)
 assert.deepEqual(wide.history,m.history)
 assert.deepEqual(wide.events,m.events)
}
