import {setup,step,HZ} from './fight.mjs'
import {roster} from './roster.mjs'
import {sound} from './audio.mjs'
import assert from 'node:assert/strict'
const names=Object.keys(roster)
assert.equal(names.length,143)
assert.equal(new Set(names.map(n=>roster[n].detail)).size,143)
assert.equal(new Set(names.map(n=>JSON.stringify(roster[n].score))).size,143)
function duel(a,b,seed=7,limit=65*HZ){
 let s=setup(a,b,seed)
 while(!s.done&&s.n<limit)step(s)
 return s
}
for(let i=0;i<143;i++){
 const pair=[names[i],names[(i+37)%143],i*71+1]
 const a=duel(...pair),b=duel(...pair)
 assert(a.done&&a.balls.every(p=>Number.isFinite(p.x+p.y+p.hp)))
 assert.deepEqual(a.events,b.events)
 assert.equal(a.winner,b.winner)
 assert(a.balls[0].casts||a.balls[0].banks||a.balls[0].hits)
 const seen=new Set()
 for(let e of a.events)if(!e.i&&!seen.has(e.kind)){
  seen.add(e.kind);const samples=sound(e)
  assert(samples.every(c=>c.every(Number.isFinite)&&c.some(v=>v!==0)),e.name+' '+e.kind)
 }
}
function forced(a,b){
 const s=setup(a,b,47)
 for(let p of s.balls){p.x=360+106*p.i;p.y=445;p.vx=p.i?-420:420;p.vy=0;p.next=990}
 return s
}
let s=forced('Nectar','Pace')
for(let i=0;i<47;i++)step(s)
assert.equal(s.events.filter(e=>e.kind==='pulse').length,3)
s=forced('Thorn','Nectar');step(s);assert(s.latch)
s.zones.push({p:s.balls[0],type:'spike',a:0,x:408,y:445,r:65,start:1,end:120,next:0,d:11})
step(s);assert(!s.latch)
s=forced('Maw','Pace');s.balls[0].suck=96
s.shots.push({p:s.balls[1],type:'slug',x:360,y:446,r:10,d:6,vx:2,vy:0,end:38,trail:[]})
s.balls[1].x=741;step(s)
assert.equal(s.balls[0].charge,1);assert.equal(s.shots.length,0)
s=forced('Mason','Pop');s.balls[1].x=788
s.zones.push({p:s.balls[0],type:'brick',x:634,y:415,r:66,start:1,end:240,next:0,d:5,blocked:0})
for(let i=0;i<3;i++)s.shots.push({p:s.balls[1],type:'round',x:634,y:444,r:14,end:36,trail:[]})
step(s);assert.equal(s.zones.length,0);assert.equal(s.shots.length,0)
s=duel('Foil','Pack',9)
assert(s.events.filter(e=>e.kind==='cut').length>5)
s=duel('Stitch','Sip',40)
assert(s.events.some(e=>e.kind==='pulse')&&s.events.some(e=>e.kind==='rattle'))
console.log('Verified all 143 replay pairs, active audio events and interaction fixtures.')

// Real seeded exchanges. Check ownership and state as well as the cue.
for(const [a,b,seed,title,check] of [
 ['Chance','Grind',36,'FLIP TO 3',s=>s.shots.some(m=>m.rerolled&&m.d===9&&m.label===3)],
 ['Patch','Rivet',1,'HIJACK',s=>s.zones.some(z=>z.fire&&z.stolen&&z.p.name==='Patch')],
 ['Mist','Ember',1,'STEAM BURST',s=>s.zones.filter(z=>z.type==='wave').length>=2],
 ['Nimbus','Spool',9,'LIVE CIRCUIT',s=>s.zones.some(z=>z.charged)],
 ['Doorway','Salvo',24,'RETURN MAIL',s=>s.shots.some(m=>m.turned&&m.p.name==='Doorway')],
 ['Halo','Bobber',37,'MOON THEFT',s=>s.shots.some(m=>m.type==='pearl'&&m.p.name==='Bobber')],
 ['Null','Salvo',30,'WORMHOLE',s=>s.zones.some(z=>z.caught)],
 ['Puff','Salvo',16,'POP BACK',s=>s.events.some(e=>e.n===s.n&&e.kind==='hit'&&e.name==='Puff'&&e.value===4)],
 ['Drift','Ember',1,'MELT',s=>s.zones.some(z=>z.design==='Drift'&&z.parts.some(q=>q.broken))]
]){
 let s=setup(a,b,seed),cue
 while(!s.done&&!cue){
  const from=s.events.length
  step(s)
  cue=s.events.slice(from).find(e=>e.kind==='counter'&&e.value===title)
 }
 assert(cue&&check(s),title)
 assert(sound(cue).every(channel=>channel.every(Number.isFinite)&&channel.some(v=>v!==0)))
}
console.log('Verified nine named counter exchanges')

// Geometry and progression for each replacement. The practice partner
// has no active cast, so each fighter can run through the same three stages.
const {default:fs}=await import('node:fs')
const designs=(fs.readFileSync(new URL('../configs/rebuilds.txt',import.meta.url),'utf8').trim()+'\n'+fs.readFileSync(new URL('../configs/second.txt',import.meta.url),'utf8').trim()).split('\n').map(l=>l.split('|')[0])
assert.equal(new Set(designs).size,112)
for(const name of designs){
 const s=setup(name,'Chance',16),[p,t]=s.balls
 t.next=1e8
 const stages=new Set()
 for(let n=0;n<2300&&stages.size<3;n++){
  // Walk the practice target onto a pressure plate to test all three closures.
  if(name==='Zip'){
   const plate=s.zones.find(z=>z.design==='Zip'&&z.start<=s.n&&z.snapped==null)
   if(plate)Object.assign(t,plate.center)
  }
  t.hp=p.hp=100;step(s)
  for(const z of s.zones)if(z.design===name&&z.start<=s.n){
   assert(z.parts.every(({b,c,w})=>Number.isFinite(b.x+b.y+c.x+c.y+w)&&w>0),name)
   if(z.parts.some(v=>v.live))stages.add(z.level)
  }
 }
 const [a,b,c]=stages
 assert(c>b&&b>a,name)
}
const train=duel('Knuckle','Toot',1)
assert(train.events.some(e=>e.value==='SMASH'&&e.name==='Knuckle'))
console.log('Verified three increasing stages for all 112 replacements and the train counter')
