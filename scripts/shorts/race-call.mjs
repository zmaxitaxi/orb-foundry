import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {callParts,phrase,unpack} from '../../orb-battle/arena/racer-lab/pit-lane.mjs'

const read=file=>readFileSync(new URL('../../orb-battle/arena/racer-lab/race-audio/'+file,import.meta.url))
export function raceCall(args,load=read){
 const parts=callParts(...args)
 const clips=parts.map(({file,hash,samples})=>{
  const bytes=load(file)
  assert.equal(createHash('sha256').update(bytes).digest('base64'),hash,'Unverified Pit Lane clip: '+file)
  return unpack(bytes,samples)
 })
 const {pcm,spans}=phrase(parts,clips)
 // Resample the entire mono line before adding it equally to both channels.
 const voice=new Float32Array(pcm.length*2)
 for(let i=0;i<pcm.length;i++){
  voice[2*i]=pcm[i]
  voice[2*i+1]=(pcm[i]+(pcm[i+1]||0))*.5
 }
 return {voice,spans}
}
export function verifyRaceCall(args,stereo){
 const {voice,spans}=raceCall(args)
 assert(stereo.length>=voice.length*2,'Truncated Pit Lane call')
 for(const [i,[start,end]] of spans.entries())for(let ch=0;ch<2;ch++){
  let ref=0,recording=0,dot=0
  for(let j=2*start;j<2*end;j++){
   const x=voice[j],y=stereo[j*2+ch]/32768
   ref+=x*x;recording+=y*y;dot+=x*y
  }
  assert(dot/Math.sqrt(ref*recording)>.88&&dot/ref>.9&&dot/ref<1.1,'Missing or distorted Pit Lane part '+(i+1))
 }
}
