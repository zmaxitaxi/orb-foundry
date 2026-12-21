// Read one completed arena metadata file. No network, publisher or credential access.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {roster} from '../source/roster.mjs'
import {racers,goals} from '../source/race.mjs'
const path=process.argv[2]
assert(path,'Usage: node launch/matchup-link.mjs path/to/metadata.json')
const {plan,videoId,status}=JSON.parse(readFileSync(path,'utf8'))
const {game,config:c}=plan
assert(Number.isInteger(c.seed)&&c.seed>=0&&c.seed<=4294967295)
const q=new URLSearchParams({play:1})
if(game==='race'){
 assert(c.names.length===2&&c.names.every(n=>Object.hasOwn(racers,n)))
 assert(Object.hasOwn(goals,c.course))
 for(const [k,v] of Object.entries({mode:'race',racer0:c.names[0],racer1:c.names[1],raceSeed:c.seed,
  shape:c.wide?'wide':'short',course:c.course,song:c.song,note:c.startNote||0,night:0}))q.set(k,v)
 if(c.layers)q.set('layers',c.layers.join('.'))
}else{
 assert(game==='battle'&&c.teams.length===2)
 q.set('light',1)
 q.set('seed',c.seed)
 if(c.wide){
  q.set('mode','long')
  q.set('format',c.together?'teams':'relay')
  assert([0,60,120].includes(c.inset))
  q.set('size',c.inset)
 }else if(c.relay)q.set('mode','relay')
 c.teams.forEach((team,i)=>{
  assert(team.length>0&&team.length<=12)
  for(const item of team){
   assert(Object.hasOwn(roster,item.name))
   assert(Number.isInteger(item.hp)&&item.hp>=1&&item.hp<=9999)
   assert(Number.isInteger(item.radius)&&item.radius>=26&&item.radius<=144)
  }
  const [first,...next]=team
  q.set(i?'b':'a',first.name)
  q.set('hp'+i,first.hp)
  q.set('r'+i,first.radius)
  if(next.length)q.set('q'+i,next.map(v=>[v.name,v.hp,v.radius].join('.')).join(','))
 })
}
if(status==='uploaded'&&/^[-\w]{11}$/.test(videoId)){
 q.set('src','youtube')
 q.set('campaign',videoId)
}
console.log('https://orb-battle-ground.vercel.app/?'+q)
