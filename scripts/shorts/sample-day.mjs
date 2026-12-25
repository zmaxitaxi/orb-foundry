// Local encoding check with an in-memory stand-in for YouTube. No network.
import {run} from './run.mjs'
import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
delete process.env.ORB_GARAGE_PROJECT
const root=mkdtempSync(tmpdir()+'/three-shorts-')
const items=[]
const client={
 async getJson(url){
  const resource=new URL(url).pathname.split('/').pop()
  if(resource==='channels')return {items:[{id:'UCDsejGbcHSKkMRwjrAQG2YQ',contentDetails:{relatedPlaylists:{uploads:'test'}}}]}
  if(resource==='playlistItems')return {items:items.map(v=>({contentDetails:{videoId:v.id}}))}
  assert.equal(resource,'videos')
  return {items}
 },
 async findVideoByRunTag(){return false},
 async uploadVideo({filePath,privacyStatus,publishAt,tags,title}){
  assert.equal(privacyStatus,'private')
  assert(tags.includes('orb-shorts-v3'))
  const id='mock'+items.length
  items.push({id,status:{publishAt,privacyStatus},snippet:{title,tags}})
  console.log(publishAt,filePath)
  return {id}
 }
}
const opts={date:'2027-01-13',clock:()=>Date.parse('2027-01-13T15:00Z'),root,mode:'publish',getClient:async()=>client}
const day=await run(opts)
assert.deepEqual(day.map(i=>i.status),Array(3).fill('uploaded'),JSON.stringify(day))
assert.equal(day[1].revision,'V19')
assert.deepEqual(day.map(i=>i.format),['R1','B1','R1'])
assert.deepEqual((await run(opts)).map(i=>i.status),Array(3).fill('existing'))
assert.equal(items.length,3)
console.log('All three verified. Retry skipped all three.')
