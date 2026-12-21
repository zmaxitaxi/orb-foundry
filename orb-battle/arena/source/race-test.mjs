import assert from 'node:assert/strict'
import {race,raceTick,racers,goals} from './race.mjs'
import {raceSound,scoreLength} from './raceaudio.mjs'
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
 console.log(course,count,draw,'draws',Math.round(time/count/120)+'s',names.map((n,i)=>n+':'+Math.round(win[i]*100/(12*(names.length-1)))).join(' '))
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

const custom={names:['Drill','Pack'],course:'Classic',layers:[1,75,50,800,5000,90000,1e6],seed:65}
for(const layers of [[],[0],[-1],[1.2],[1e12+1],Array(33).fill(1)])assert.throws(()=>race({...custom,layers}))
function finish(config){
 const m=race(config)
 while(!m.over&&m.tick<40000)raceTick(m)
 assert(m.over)
 return m
}
const dry=finish(custom)
assert.deepEqual(dry.walls,custom.layers)
for(const song of ['runaway','clocks','blinding','elise','star','joy','canon','army','smoke','arcade','stomp','king','cancan','fifth']){
 const m=finish({...custom,song})
 assert.deepEqual(m.history,dry.history)
 assert.equal(m.tick,dry.tick)
 const notes=m.events.filter(e=>e.note!=null)
 assert(notes.length>=10)
 const next=finish({...custom,song,startNote:notes.length})
 assert.equal(next.events.find(e=>e.note!=null).note,notes.length)
 assert.deepEqual(next.history,dry.history)
 assert(scoreLength(song)>=40)
 const first=notes[0]
 assert.deepEqual(raceSound({...first,note:scoreLength(song)})[0],raceSound(first)[0])
 for(const [j,e] of notes.entries()){
  assert.equal(e.note,j)
  assert(e.bounce)
  if(j)assert(e.n>=notes[j-1].n+notes[j-1].duration)
 }
 for(const e of [notes[0],notes[8],m.events.at(-1)])assert(raceSound(e).every(a=>a.every(Number.isFinite)&&a.some(x=>x>.01)))
}
for(const name of names)for(const v of [1,1e12])finish({...custom,names:[name,name],layers:Array(32).fill(v)})
console.log('Custom layers, all fourteen arrangements and sound-independent results passed.')

// A glancing impact must spend the remaining fraction of its step moving away.
for(const name of names){
 const m=race({names:[name,'Double'],seed:12,course:'Classic'})
 const b=m.lanes[0].balls[0]
 Object.assign(b,{x:445,y:640,vx:720,vy:0})
 raceTick(m)
 assert(Math.abs(b.y-640-1750/120**2)<1e-9)
 assert(b.vx<0&&Math.abs(b.x-443)<.01)
 assert(Math.abs(b.vy-3500/120)<1e-9)
}
const drop=race({names:['Double','Square'],seed:7,course:'Classic'})
const body=drop.lanes[0].balls[0]
Object.assign(body,{y:894,vy:1800})
raceTick(drop)
assert(body.y<897&&body.vy<0&&body.hits===1)

const echo=run('Echo','Pack',44,'Classic')
assert(!echo.events.some(e=>e.note!=null))
assert(echo.events.filter(e=>e.kind==='echo').every(e=>e.note==null))
const drill=race({names:['Drill','Saw'],course:'Classic',seed:44,layers:[1,500]})
while(!drill.lanes[0].level)raceTick(drill)
assert(!drill.lanes[0].balls[0].taps)
assert.equal(drill.lanes[0].hp,500)
for(const song of ['army','smoke','elise','fifth','king','canon']){
 const m=finish({...custom,song})
 const e=m.events.find(e=>e.note===0)
 assert.deepEqual(raceSound({...e,note:scoreLength(song)}),raceSound(e))
}

for(const config of [
 {names:['Fuse','Magnet'],seed:395473977,song:'joy',course:'Classic'},
 {names:['Pack','Pack'],seed:9,song:'star',course:'Marathon'},
 {names:['Frost','Fuse'],seed:4,song:'army',course:'Classic'}
]){
 const m=finish(config)
 const notes=m.events.filter(e=>e.note!=null)
 assert.equal(m.frame,Math.ceil(m.tick*.75))
 if(config.song==='joy'){
  assert.equal(m.frame,2562)
  assert.equal(notes[0].n,69)
  assert.equal(notes[1].n,199)
 }
 if(config.song==='star')assert(notes.length>2*scoreLength('star'))
 // Independently reconstruct note onsets from the raw physical contacts.
 const expectedTicks=[]
 for(const e of m.events)if(e.bounce&&e.n-(expectedTicks.at(-1)??-Infinity)>=12)expectedTicks.push(e.n)
 assert.deepEqual(notes.map(e=>e.n),expectedTicks)
 assert(notes.every(e=>['hit','wall','charge','break'].includes(e.kind)))
 let end=0
 for(const e of notes){
  const [l,r]=raceSound(e)
  assert.deepEqual(l,r)
  assert(e.n*400>=end)
  end=e.n*400+l.length
  assert(l.some(x=>Math.abs(x)>.01))
 }
 assert(m.tick-notes.at(-1).n<200)
}
