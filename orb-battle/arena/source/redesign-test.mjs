import assert from 'node:assert/strict'
import {setup,step,HZ} from './fight.mjs'
import {finaleParts} from './finale.mjs'
import {pose,construct} from './setpieces.mjs'
import {stance} from './action.mjs'
function run(a,b,seed,seconds){
 const s=setup(a,b,seed)
 while(!s.done&&s.n<seconds*HZ)step(s)
 return s
}
// A damage-free round must still ready both abilities. Seed parity sets first priority.
for(const seed of [1,2]){
 const s=setup('Arc','Flare',seed)
 for(const p of s.balls){p.next=1e6;p.shield=1e6}
 while(s.n<19*HZ)step(s)
 assert(s.balls.every(p=>p.hp===100&&p.power===0))
 const ult=s.events.filter(e=>e.kind==='ultimate')
 assert.deepEqual(ult.map(e=>e.n),[960,1201,1920,2161])
 assert.equal(ult[0].i,seed%2)
}
function sample(name,cast=1){
 const s=setup(name,'Chance',11),[p,t]=s.balls
 p.casts=cast
 construct(s,p,t,name,{x:450,y:450})
 const z=s.zones[0]
 pose(z,z.start+40)
 return z
}
const arc=sample('Arc')
assert.equal(arc.angle,sample('Arc').angle)
const four=finaleParts({...arc,x:450,y:450},.6)
for(const test of [c=>c.x<0,c=>c.x>900,c=>c.y<0,c=>c.y>900])assert(four.some(q=>test(q.c)))
assert.deepEqual([1,2,3].map(i=>sample('Fold',i).method),['cut','push','freeze'])
const nova=sample('Nova')
for(const [i,active] of [[0,true],[60,false],[132,true]]){
 pose(nova,nova.start+i)
 assert.equal(nova.parts.length,4)
 assert(nova.parts.every(v=>v.live===active))
}
const trap=sample('Zip')
assert(!trap.parts[0].live)
trap.snapped=trap.start+40;pose(trap,trap.snapped+14)
assert(trap.parts[0].live)
const pip=run('Pip','Zip',18,16)
assert(pip.events.some(e=>e.kind==='heal'&&e.value===4))
const tilt=run('Nova','Tilt',12,13)
assert(tilt.events.some(e=>e.name==='Tilt'&&e.kind==='hit'&&e.value===34))
const rail=run('Toot','Arc',2,7)
assert(rail.balls[0].v>rail.balls[0].baseSpeed)
assert(rail.zones.filter(z=>z.design==='Toot').every(z=>z.parts.every(q=>q.skin==='rails')))
while(!rail.done&&rail.n<1100)step(rail)
assert(rail.finale.parts.some(q=>q.type==='car'))
const z=setup('Zenith','Chance',3)
const [p,t]=z.balls
p.cast=1;p.casts=1;p.bearing=0
assert(stance(p,t,21).active&&!stance(p,t,43).active&&stance(p,t,65).active)
assert(stance(p,t,65).d>stance(p,t,21).d)
const ember=run('Ember','Chance',7,4)
assert(!ember.zones.some(z=>z.style==='wick'))
console.log('Verified recurring clocks, seeded tie order and redesigned attack interactions.')
