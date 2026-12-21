import assert from 'node:assert/strict'
import {series,tick} from './series.mjs'
import {bosses} from './bosses.mjs'
import {roster} from './roster.mjs'
import {enemy} from './fight.mjs'

const entry=name=>({name})
function run(a,b,seed,inset=0){
 const m=series({teams:[a.map(entry),b.map(entry)],wide:true,together:true,seed,inset})
 const s=m.s
 assert.equal(s.balls.length,a.length+b.length)
 for(const p of s.balls)assert.notEqual(p.team,enemy(s,p).team)
 while(!m.over&&m.tick<12000){
  tick(m)
  if(m.tick%30===0)for(const p of s.balls)assert(Number.isFinite(p.x+p.y+p.hp),p.name)
 }
 assert(m.over)
 assert.equal(m.round,1)
 assert.equal(s.winner,s.balls.find(p=>p.hp)?.team??-1)
 assert(s.balls.every(p=>!p.hp||p.team===s.winner))
 assert.equal(m.events.filter(e=>e.kind==='finish').length,1)
 return [m.tick,m.history,m.events.length]
}
const sample=[['Foil','Drift'],['Arc','Ember'],15]
const result=run(...sample)
assert.deepEqual(run(...sample),result)
console.log(result[0]/120,result[1])
const all=[...Object.keys(roster),...bosses]
for(let i=0;i<all.length;i+=4)run(all.slice(i,i+2),all.slice(i+2,i+4),i+1,60)
for(const boss of bosses)run([boss],['Dusk','Lance','Arc','Foil','Pack'],19)
run(Array(12).fill('Foil'),Array(12).fill('Anchor'),407,120)
console.log('All roster entries, bosses, duplicates, 12v12 and deterministic replay passed')
