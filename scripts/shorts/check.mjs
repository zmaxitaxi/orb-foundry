import {run} from './run.mjs'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
delete process.env.ORB_GARAGE_PROJECT
await import('./check-battle.mjs')
const root=mkdtempSync(tmpdir()+'/schedule-test-')
const opts={date:'2027-07-04',root,clock:()=>Date.parse('2027-07-04T13:00Z')}
await assert.rejects(run({...opts,slotId:'noon-longform'}))
let videos=[],channel='UCDsejGbcHSKkMRwjrAQG2YQ'
const client={async getJson(url){
 const part=new URL(url).pathname.split('/').pop()
 if(part==='channels')return {items:[{id:channel,contentDetails:{relatedPlaylists:{uploads:'local'}}}]}
 if(part==='playlistItems')return {items:videos.map(v=>({contentDetails:{videoId:v.id}}))}
 assert.equal(part,'videos')
 return {items:videos}
}}
const check=()=>run({...opts,mode:'check',getClient:async()=>client})
const a=await check()
assert.deepEqual(a.map(x=>x.publishAt),['2027-07-04T19:00:00.000Z','2027-07-04T22:00:00.000Z','2027-07-05T00:00:00.000Z'])
assert.deepEqual(readdirSync(root),[])
videos=[{id:'other',status:{publishAt:'2027-07-05T01:00:00Z'},snippet:{}}]
assert.deepEqual((await check()).map(i=>i.status),Array(3).fill('protected-day'))
videos=[]
channel='wrong'
assert.match((await check())[0].error,/Wrong YouTube channel/)
const last=[[],[]]
for(let i=1;i<=7;i++){
 const date='2027-01-0'+i
 const day=await run({...opts,date})
 assert.deepEqual(day.map(x=>x.format),['R1','B1','R1'],JSON.stringify(day))
 assert.deepEqual(day.map(x=>x.publishAt.slice(11,16)),['20:00','23:00','01:00'])
 const today=[]
 for(const entry of day){
  assert.equal(entry.status,'planned')
  assert(entry.metadata.description.includes('#Shorts'))
  assert(entry.metadata.title.includes(' vs '))
  const game=entry.format==='R1'?'race':'battle'
  if(game==='battle'){
   assert.equal(entry.revision,'V19')
   assert(entry.metrics.leadChanges>=4 && entry.metrics.lateReversal)
   assert(entry.metrics.firstHitSeconds<=230/120 && entry.metrics.longestGapSeconds<=3)
   assert(entry.metrics.winnerHealthFraction<=.2)
  }
  for(const n of entry.internal){
   const id=game+n
   assert(![...last.flat(),...today].includes(id),id)
   today.push(id)
  }
  writeFileSync(join(root,entry.runTag+'.receipt.json'),JSON.stringify({game,names:entry.internal,videoId:entry.runTag,status:'uploaded',autoId:entry.autoId,version:'orb-shorts-v3'}))
 }
 last.shift();last.push(today)
 console.log(date,day.map(x=>x.metadata.title))
}
writeFileSync(join(root,a[0].runTag+'.receipt.json'),JSON.stringify({status:'pending'}))
assert.match((await run(opts))[0].error,/Pending/)
console.log('OK')
