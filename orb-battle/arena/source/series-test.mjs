import assert from 'node:assert/strict'
import {series,tick} from './series.mjs'
import {bosses} from './bosses.mjs'
import {setup,step} from './fight.mjs'
import {sound} from './audio.mjs'
import {roster} from './roster.mjs'
const config={teams:[[{name:'Foil',hp:1},{name:'Nova',hp:301}],[{name:'Ember',hp:200},{name:'Pip',hp:25}]],seed:3,inset:60}
const game=series(config)
while(!game.s.done)tick(game)
const survivor=game.s.balls[1],elapsed=game.s.n
assert.equal(game.s.winner,1)
while(game.round===1)tick(game)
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
