import {voiced,callParts,unpack,phrase} from './pit-lane.mjs'
import {synth,cues} from './synthesis.mjs'
const cache=new Map(),active=new Set(),last=new Map()
let generation=0,quietUntil=0
const victory='world-cup-ko.wav'
export function preloadFinish(ctx){
 for(const n of [2,3])sample(ctx,'phase'+n+'.wav')
 return sample(ctx,victory)
}
function loadPart({file,hash,samples}){
 if(!cache.has(file)){
  const job=fetch(new URL('./race-audio/'+file,import.meta.url),{integrity:'sha256-'+hash})
   .then(r=>r.arrayBuffer()).then(b=>unpack(new Uint8Array(b),samples))
   .catch(e=>{cache.delete(file);throw e})
  cache.set(file,job)
 }
 return cache.get(file)
}
function sample(ctx,name){
 if(!cache.has(name))cache.set(name,fetch(new URL('./race-audio/'+name,import.meta.url)).then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(()=>{cache.delete(name);return null}))
 return cache.get(name)
}
function trigger(ctx,b,when,volume,rate=1){
 if(!b)return
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=b;source.playbackRate.value=rate;gain.gain.value=volume
 source.connect(gain).connect(ctx.destination)
 active.add(source);source.onended=()=>active.delete(source);source.start(when)
}
export function hush(){
 generation++;quietUntil=0;last.clear()
 for(const source of active)source.stop()
 active.clear()
}
export async function announce(ctx,args){
 const g=generation
 effect(ctx,"launch",.32)
 quietUntil=ctx.currentTime+3
 const featured=args[0]==='purple-sun'&&args[1]==='black-hole'
 try{
  const intro=featured?await sample(ctx,'pit-lane.mp3'):null
  let words
  if(intro)words=[intro]
  else if(voiced(...args)){
   const parts=callParts(...args)
   const {pcm}=phrase(parts,await Promise.all(parts.map(loadPart)))
   const buffer=ctx.createBuffer(1,pcm.length,24000)
   buffer.copyToChannel(pcm,0)
   words=[buffer]
  }else{
   // Existing site recordings remain available for names outside the new bank.
   words=await Promise.all([args[0],'versus',args[1],'pick-winner'].map(id=>sample(ctx,id+'.mp3')))
   if(words.some(b=>!b))throw Error('Missing name')
  }
  if(g!==generation)return
  let t=ctx.currentTime+.02
  for(const b of words){trigger(ctx,b,t,.85);t+=b.duration+.018}
  quietUntil=t
 }catch{if(g===generation)quietUntil=0}
}
function volume(ctx){
 return 1-.76*Math.max(0,Math.min(1,1-(ctx.currentTime-quietUntil)/.35))
}

function effect(ctx,id,volume,rate=1){
 if(!cache.has(id)){
  const x=synth(id),b=ctx.createBuffer(1,x.length,48000)
  b.copyToChannel(x,0);cache.set(id,b)
 }
 trigger(ctx,cache.get(id),ctx.currentTime,volume,rate)
}
export function charge(ctx,m){
 for(const p of m.fighters){
  if(p.raceOrbId!=='purple-sun')continue
  const left=p.racePurpleSunNextReadyAt-m.time
  if(left<=1.24&&left>1.23&&last.get(p.id)!==p.racePurpleSunNextReadyAt){
   last.set(p.id,p.racePurpleSunNextReadyAt)
   effect(ctx,'windup',.53*volume(ctx))
  }
 }
}
export function soundEvent(ctx,e){
 if(e.type==='race-phase'){
  const g=generation
  sample(ctx,'phase'+e.level+'.wav').then(b=>{
   if(g===generation&&b)trigger(ctx,b,ctx.currentTime,.5*volume(ctx))
  })
  return
 }
 if(e.type==='race-finish'){
  hush()
  const g=generation
  preloadFinish(ctx).then(b=>{
   if(g!==generation)return
   if(b)trigger(ctx,b,ctx.currentTime,.93)
   else effect(ctx,'finish',.76)
  })
  return
 }
 cues(e,last,(id,gain,rate)=>effect(ctx,id,.78*volume(ctx)*gain,rate))
}
