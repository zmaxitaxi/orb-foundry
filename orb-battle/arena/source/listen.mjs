// node source/listen.mjs [names...] > reel.f32 ; stereo interleaved 48kHz
import assert from 'node:assert/strict'
import {roster} from './roster.mjs'
import {sound,track} from './audio.mjs'
import {signature} from './voices.mjs'
import {createHash} from 'node:crypto'
const all=Object.keys(roster).filter(n=>roster[n].weapon).sort()
assert.equal(all.length,54)
const list=process.argv.length>2?process.argv.slice(2):all,hashes=new Set()
let index=0
for(const name of list){
 const events=['cast','ultimate','unleash','resolve'].map((kind,i)=>({name,kind,n:[0,108,152,250][i],x:450,i:0,value:1}))
 for(const e of events){
  assert(signature(e))
  const [a,b]=sound(e)
  assert(a.every(Number.isFinite)&&b.every(Number.isFinite)&&a.some(v=>Math.abs(v)>.03))
  assert.deepEqual(sound(e)[0],a)
  const key=createHash('sha256').update(a).digest('hex')
  assert(!hashes.has(key),name+' '+e.kind)
  hashes.add(key)
 }
 const pcm=track(events,192)
 console.error([(index++*3.2).toFixed(1),name,roster[name].rule,roster[name].ultimate].join('\t'))
 if(!process.stdout.write(Buffer.from(pcm.buffer)))await new Promise(resolve=>process.stdout.once('drain',resolve))
}
