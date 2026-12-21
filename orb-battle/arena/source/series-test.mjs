import assert from 'node:assert/strict'
import {series,tick} from './series.mjs'
import {bosses} from './bosses.mjs'
import {setup,step} from './fight.mjs'
import {sound} from './audio.mjs'
import {roster} from './roster.mjs'
const config={teams:[[{name:'Foil',hp:1},{name:'Nova',hp:301}],[{name:'Ember',hp:200},{name:'Pip',hp:25}]],seed:3,inset:60}
const game=series(config)
const first=game.s
while(!first.done)tick(game)
const survivor=first.balls[1],elapsed=first.n
assert.equal(first.winner,1)
assert.equal(game.round,2)
assert.equal(game.tick,elapsed)
assert.equal(game.s.n,0)
assert.equal(game.s.balls[1].x,survivor.x)
assert.equal(game.s.balls[1].y,survivor.y)
const incoming=game.s.balls[0]
assert(incoming.entry&&Math.hypot(incoming.vx,incoming.vy)>incoming.v)
assert(Math.hypot(incoming.x-survivor.x,incoming.y-survivor.y)>=incoming.r+survivor.r)
assert.equal(game.s.balls[1].hp,survivor.hp)
assert.equal(game.s.balls[1].readyAt,Math.max(0,survivor.readyAt-elapsed))
assert.equal(game.s.balls[0].hp,301)
const again=series(config)
for(const m of [game,again])while(!m.over)tick(m)
assert.deepEqual(game.history,again.history)
assert.deepEqual(game.events,again.events)
assert(game.events.every((e,i)=>!i||game.events[i-1].n<=e.n))
const frost=setup('Rime','Oath',42,{hp:[200,700]})
assert.equal(frost.balls[0].hp,1)
for(const boss of bosses){
 const s=setup(boss,'Pip',5,{hp:[undefined,9999]})
 while(s.n<1400&&!s.done){
  if(s.n===260&&boss==='Sol')s.balls[0].hp=160
  step(s)
 }
 const p=s.balls[0]
 assert(p.ultimates>0)
 if(boss==='Sol')assert.equal(p.phase,2)
 if(boss==='Oath'){
  assert(!s.events.some(e=>e.i===0&&e.kind==='hit'&&e.n<960))
  assert(s.balls[1].hp===0||s.balls[1].hp===9999)
 }
 for(const e of s.events.filter(e=>e.i===0)){
  const [l,r]=sound(e)
  assert(l.every(Number.isFinite)&&r.every(Number.isFinite))
 }
}
console.log('Verified HP, relay cooldown carry, seeded replay, five boss timers, damage and audio.')
if(process.argv.includes('--benchmark')){
 const names=Object.keys(roster).filter(n=>roster[n].weapon)
 for(const name of bosses){
  let wins=0,dur=0,kills=0
  for(let seed=0;seed<36;seed++){
   const m=series({teams:[[{name}],Array.from({length:4},(_,i)=>({name:names[(seed*7+i*11)%54]}))],seed,inset:seed%3*60})
   while(!m.over)tick(m)
   dur+=m.tick/120;kills+=m.next[1]
   if(!m.next[0])wins++
  }
  console.log(name,wins,'wins',kills/36,'kills',dur/36,'seconds')
 }
}

// Every handoff shares its tick with the KO, including the last reserve.
const relay=series({relay:true,seed:3,teams:[
 [{name:'Foil',hp:1},{name:'Nova',hp:5},{name:'Ember',hp:180}],
 [{name:'Pack',hp:12},{name:'Thorn',hp:10},{name:'Nectar',hp:8}]
]})
let handoffs=0
while(!relay.over&&relay.tick<20000){
 const previous=relay.s
 tick(relay)
 if(previous.done&&!relay.over){
  handoffs++
  assert.notEqual(relay.s,previous)
  assert.equal(relay.s.n,0)
  assert(relay.s.balls.some(p=>p.entry))
  assert.equal(relay.events.at(-1).kind,'slam')
 }
}
assert.equal(handoffs,4)
assert.equal(relay.s.winner,0)
assert.equal(relay.events.filter(e=>e.kind==='finish').length,1)
assert.deepEqual(relay.config.teams[0].map(p=>p.name),['Foil','Nova','Ember'])
