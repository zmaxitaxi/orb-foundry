import assert from 'node:assert/strict'
import {takes} from './takes.mjs'
import {roster} from './roster.mjs'
import {sound} from './audio.mjs'
import {setup,step} from './fight.mjs'
const names=Object.keys(roster).filter(n=>roster[n].weapon)
const keys=Object.keys(takes)
assert.equal(new Set(Object.values(takes)).size,keys.length)
function check(event,key){
 const [a,b]=sound(event), [c]=sound({...event,hybrid:false})
 assert(a.every(Number.isFinite)&&b.every(Number.isFinite)&&a.some(v=>v!==0),key)
 assert.deepEqual(sound(event)[0],a)
 assert.equal(Buffer.from(a.buffer).equals(Buffer.from(c.buffer)),!Object.hasOwn(takes,key),key)
}
for(const name of names){
 const attack=name==='Foil'?'swing':name==='Halo'?'moon':'cast'
 const seen=new Map()
 for(let seed=1;seed<=20&&seen.size<2;seed++){
  const s=setup(name,'Ember',seed)
  while(!s.done)step(s)
  for(const e of s.events)if(e.i===0&&(e.kind===attack||e.kind==='ultimate'))seen.set(e.kind,e)
 }
 assert.equal(seen.size,2,name)
 check(seen.get(attack),name+'.cast')
 check(seen.get('ultimate'),name)
}
for(const kind of ['bank','hit','clack'])for(let i=0;i<(kind==='clack'?2:3);i++){
 check({kind,name:'Rift',x:450,n:0,i,value:3+6*i},kind+i)
}
if(keys.length>9){
 assert.equal(keys.length,127)
 for(const name of ['Reef','Rime','Oath','Sol','Loom']){
  for(const [kind,key] of [['ultimate',name],['cast',name+'.cast'],['releaseBoss',name+'.release'],['molten',name+'.phase']]){
   if(Object.hasOwn(takes,key))check({name,kind,n:960,i:0,x:450},key)
  }
 }
}
console.log('Verified real attack and ultimate triggers for',names.length,'fighters and three contact types with',keys.length,'local recordings')
