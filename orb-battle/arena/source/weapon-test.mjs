import assert from 'node:assert/strict'
import {setup,step} from './fight.mjs'
import {stance,ordnance} from './action.mjs'
import {roster} from './roster.mjs'
import {sound} from './audio.mjs'
const group=style=>Object.keys(roster).filter(n=>roster[n].style===style)
assert.equal(group('form').length,30)
assert.equal(group('strike').length,11)
assert.deepEqual(group('fire').sort(),Object.keys(ordnance).sort())
function range(name,distance){
 const s=setup(name,'Chance',14),[p,t]=s.balls
 for(const b of s.balls)Object.assign(b,{x:135+b.i*distance,y:435,vx:.01,vy:0,v:.01,next:b.i?9999:1})
 return s
}
for(const name of group('fire')){
 const s=range(name,610),[p,t]=s.balls
 step(s)
 const round=s.shots.find(m=>m.model===name)
 assert(round&&round.x>p.x+110&&round.vx>0,name)
 assert.equal(t.hp,100)
 assert(s.events.some(e=>e.kind==='launch'))
 if(name==='Brine')assert.equal(p.thrown,round)
 for(let i=0;i<110;i++)step(s)
 assert(t.hp<100,name+' missed stationary target')
 if(name==='Brine')assert(round.back&&round.vx<0,name)
 if(name!=='Rivet')assert(s.zones.some(z=>z.design===name),name)
}
for(const name of group('strike')){
 const d=({Thud:209,Knuckle:192,Tether:261})[name]||143
 const s=range(name,d),[p,t]=s.balls
 step(s);assert.equal(t.hp,100)
 for(let i=0;i<38;i++){
  step(s)
  if(t.hp<100){
   assert(stance(p,t,s.n).active,name)
   break
  }
 }
 assert(t.hp<100,name+' missed on active frames')
 const far=range(name,605)
 for(let j=0;j<39;j++)step(far)
 assert.equal(far.balls[1].hp,100,name+' hit beyond reach')
}
for(const [kind,names] of [['launch',group('fire')],['swing',group('strike')]]){
 const samples=names.map(name=>sound({n:19,name,i:0,x:450,kind})[0])
 assert(samples.every(a=>a.every(Number.isFinite)&&a.some(v=>v!==0)))
}
console.log('Passed eight ranged weapons, eleven direct strikes, missed swings and audio')
