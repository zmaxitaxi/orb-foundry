import assert from 'node:assert/strict'
import {series,tick} from './series.mjs'
import {edges,touch,closest} from './contact.mjs'
import {roster} from './roster.mjs'
import {stance} from './action.mjs'
import {setup,step} from './fight.mjs'

const scythe=edges({x:0,y:0,name:'Dusk',side:1},{angle:0,length:200,age:25},0)
assert(!touch(scythe,{x:80,y:0,r:20}),'handle should miss')
assert(touch(scythe,{x:101,y:91,r:3}),'curved tip should connect')
assert.deepEqual(closest({x:100,y:50},{x:0,y:0},{x:200,y:0}),{x:100,y:0})
const teams=['Dusk','Zenith'].map(name=>[{name,hp:180,radius:54}])
function run(impact){
 const m=series({teams,seed:6,inset:0,impact})
 let clash=0,held=0,lastUltimate=-Infinity,uses=0
 while(!m.over){
  const before=m.s.n,hp=m.s.balls.map(p=>p.hp),count=m.events.length
  tick(m)
  assert(m.tick<9000)
  if(impact){
   const countNow=m.s.balls.reduce((total,b)=>total+b.ultimates,0)
   assert(m.s.balls.every(b=>b.ultimates<=1 && b.rush===undefined))
   if(countNow!==uses){
    assert.equal(countNow,uses+1)
    assert(m.s.n-lastUltimate>=600)
    lastUltimate=m.s.n
    uses=countNow
   }
  }
  if(m.s.n===before){
   held++
   assert.equal(count,m.events.length)
   assert.deepEqual(hp,m.s.balls.map(p=>p.hp))
  }else if(m.s.balls.every(p=>p.clash===m.s.n)){
   clash++
   // A separate live ability may connect during the same tick.
   assert(m.events.slice(count).some(e=>e.kind==="cut"))
   if(!m.events.slice(count).some(e=>e.kind==="hit"||e.kind==="heal"))assert.deepEqual(hp,m.s.balls.map(p=>p.hp))
   assert(m.s.balls.every(p=>p.deflect.n===m.s.n))
  }
 }
 assert.equal(held,m.tick-m.s.n)
 if(impact)assert(held&&clash)
 else assert.equal(m.tick,3893)
 return m.events
}
run(false)
assert.deepEqual(run(true),run(true))
const rosterNames=Object.keys(roster).filter(name=>roster[name].weapon)
for(const name of rosterNames){
 const s=setup(name,'Dusk',6)
 s.impact=true
 const p=s.balls[0]
 let active=0
 for(let i=0;i<1800&&!s.done;i++){
  step(s)
  assert(s.balls.every(b=>[b.x,b.y,b.hp,b.vx,b.vy].every(Number.isFinite)),name)
  if(p.spec.style!=='strike')continue
  const w=stance(p,s.balls[1],s.n)
  if(!w.active)continue
  active++
  const shape=edges(p,w,s.n)
  assert(touch(shape,{...shape[0][0],r:1}),name)
  assert(!touch(shape,{x:3000,y:0,r:54}),name)
 }
 if(p.spec.style==='strike')assert(active,name)
}
console.log('Passed geometry, clashes, hitstop, deterministic replay and',rosterNames.length,'Arsenal fighters')

// Prove that a blade can connect in recovery even after an earlier strike,
// cannot farm damage while embedded, and can connect again on re-entry.
for(const name of ['Dusk','Rift','Zenith','Foil']){
 const s=setup(name,'Chance',31),[p,t]=s.balls
 s.impact=true
 function pose(x){
  for(const b of [p,t])Object.assign(b,{x:b===p?300:x,y:400,vx:1,vy:0,v:1,cast:-500,next:1000,readyAt:1000})
  Object.assign(p,{struck:true,cool:1000,arm:{angle:0,length:210},omega:0})
  step(s)
 }
 pose(539)
 assert(t.hp<100,name+' missed outside active window')
 const hp=t.hp
 assert(p.deflect.n===1&&t.vx>0&&p.vx<0)
 pose(539)
 assert.equal(t.hp,hp,name+' repeated while embedded')
 pose(740)
 assert.equal(t.hp,hp)
 pose(539)
 assert(t.hp<hp,name+' failed on re-entry')
}
console.log('Passed recovery, impact impulses, sustained overlap and blade re-entry')

// Every Arsenal kit must show both an ordinary physical contact and an ultimate contact.
const {response}=await import('./momentum.mjs')
const {impactTuning}=await import('./impact-tuning.mjs')
const pool=rosterNames.slice().sort()
assert.deepEqual(Object.keys(response).sort(),pool)
assert.deepEqual(Object.keys(impactTuning).sort(),pool)
for(const [index,name] of pool.entries()){
 let normal=false,ultimate=false
 for(let seed=1;seed<=12&&!(normal&&ultimate);seed++){
  const teams=[name,pool[(index+seed+21)%pool.length]].map(name=>[{name,hp:240,radius:54}])
  const m=series({teams,seed,inset:0,impact:true})
  while(!m.over&&!(normal&&ultimate)){
   const from=m.events.length
   tick(m)
   const s=m.s,p=s.balls[0]
   assert(m.tick<10000,name)
   if(!m.events.slice(from).some(e=>!e.i&&e.kind==='hit'))continue
   const hit=s.effects.find(e=>e.kind==='contact'&&!e.i&&e.born===s.n)
   if(!hit)continue
   assert.equal(hit.material,response[name])
   assert(Number.isFinite(hit.x+hit.y+hit.a))
   if(s.finale?.p===p&&s.finale.struck===s.n)ultimate=true
   else normal=true
  }
 }
 assert(normal&&ultimate,'Missing physical hit on '+name)
}
console.log('Verified regular and ultimate contacts across all 54 fighters')

// Each signature fighter keeps their own charge while the opponent casts.
{
 const m=series({teams:['Zenith','Flare'].map(name=>[{name,hp:800,radius:54}]),seed:35,inset:0,impact:true,signature:true})
 tick(m)
 m.s.n=959
 for(const p of m.s.balls){p.pips=6;p.meter=1}
 tick(m)
 const first=m.s.finale.p
 assert.equal(first.meter,0)
 assert.equal(m.s.balls[1-first.i].meter,1)
 while(!m.over&&m.tick<12000&&m.s.balls.some(p=>p.ultimates<3))tick(m)
 assert(m.s.balls.every(p=>p.ultimates>=3))
}
for(const [i,name] of pool.entries()){
 const opponent=pool[(i+17)%pool.length]
 const teams=[name,opponent].map(name=>[{name,hp:150,radius:54}])
 const m=series({teams,seed:41+i,inset:0,impact:true,signature:true})
 let count=0,last=[0,0]
 while(!m.over){
  const from=m.events.length
  tick(m)
  assert(m.tick<12000,name)
  assert(!m.s.zones.some(z=>['Lance','Scope','Rift'].includes(z.design)))
  for(const e of m.events.slice(from))if(e.kind==='ultimate'){
   count++
   assert.equal(m.s.finale.p.i,e.i)
   assert(m.s.n-last[e.i]>=960)
   last[e.i]=m.s.n
   assert(m.s.balls[e.i].meter===0 && m.s.balls[e.i].contacts>0)
   assert(m.s.n>=960)
  }
 }
 assert.equal(m.s.balls.reduce((n,p)=>n+p.ultimates,0),count)
}
console.log('Verified independent ultimate recharge in 54 signature duels')

// Every fighter must have one explicit equipment decision.
const {loadouts,drawGrip}=await import('./loadout.mjs')
assert.deepEqual(Object.values(loadouts).flat().sort(),pool)
for(const name of pool){
 const p={name,next:130,cast:0}
 const direct=['blade','strike'].includes(roster[name].style)
 assert.equal(loadouts.contact.includes(name),direct,name)
 assert.equal(drawGrip(p,80),direct||loadouts.launcher.includes(name),name)
 assert.equal(drawGrip(p,125),!loadouts.bare.includes(name),name)
}
// Former circular stalemates. Count an actual weapon clash or damage, never
// idle swings and wall bounces. Include the opening and final gaps.
const waits=[]
for(const [a,b,seed] of [
 ['Slice','Foil',1372247],['Foil','Mason',1371089],['Butter','Rift',1370356],
 ['Thud','Mason',1372468],['Slice','Mason',1372256],['Dusk','Mason',1370930]
]){
 const teams=[a,b].map(name=>[{name,radius:54,hp:135}])
 const m=series({teams,impact:true,signature:true,inset:0,seed})
 let last=0,gap=0
 while(!m.over){
  const from=m.events.length
  tick(m)
  assert(m.tick<12000)
  if(m.events.slice(from).some(e=>e.kind==='hit'||(e.kind==='cut'&&m.s.balls.every(p=>p.clash===m.s.n)))){
   gap=Math.max(gap,m.tick-last)
   last=m.tick
  }
 }
 assert(m.s.closeCombat)
 assert(m.events.some(e=>e.kind==='hit'))
 waits.push(Math.max(gap,m.tick-last))
}
assert(waits.every(t=>t<720),JSON.stringify(waits))
console.log('All 54 loadouts and melee recovery cases passed',waits)

// Signature Sword grows on blade contact only. It never launches echoes.
{
 const m=series({teams:['Foil','Dusk'].map(name=>[{name,hp:215,radius:54}]),seed:91,inset:0,impact:true,signature:true})
 const p=m.s.balls[0]
 const base=p.reach
 while(!m.over&&m.tick<12000){
  tick(m)
  assert.equal(p.reach,base+18*(p.bladeHits||0))
  assert(!m.s.shots.some(q=>q.p===p&&q.type==='arcblade'))
 }
 assert(m.over&&p.bladeHits>3)
 const sword=length=>edges({name:'Foil',x:0,y:0},{angle:0,flip:1,longGrip:true,length},0)
 assert.deepEqual(sword(base)[1],sword(p.reach)[1])
 assert(!touch(sword(base),{x:p.reach-1,y:0,r:2}))
 assert(touch(sword(p.reach),{x:p.reach-1,y:0,r:2}))
 assert(!touch(sword(p.reach),{x:p.reach+5,y:0,r:2}))
}
