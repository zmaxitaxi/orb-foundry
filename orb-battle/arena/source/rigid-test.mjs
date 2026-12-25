import assert from 'node:assert/strict'
import {stance} from './action.mjs'
import {windup} from './signature.mjs'
import {edges} from './contact.mjs'
import {loadouts} from './loadout.mjs'

function grip(name,rank,n){
 const p={name,x:0,y:0,side:1,swingSide:1,rank,cast:0,next:150,casts:1}
 const w=stance(p,{x:120,y:0},n,true)
 windup(p,w,1)
 return w.length
}
for(const name of [...loadouts.contact,...loadouts.launcher,...loadouts.casting]){
 if(name==='Foil')continue // Sword uses its own growing profile.
 for(const n of [0,20,55,88,134]){
  const base=grip(name,0,n)
  assert(Number.isFinite(base))
  for(const rank of [1,8,32]){
   assert.equal(grip(name,rank,n),base+(name==='Tether'?17*rank:0),name)
  }
 }
}
const head=length=>edges({x:0,y:0,name:'Tether'},{angle:0,length,longGrip:true,solid:true,flip:1},60)[0]
for(const [i,p] of head(248).entries()){
 const q=head(758)[i]
 assert(Math.abs(p.x+510-q.x)<1e-8&&p.y===q.y)
}
console.log('Fixed profiles through rank 32 and invariant mace head verified')
