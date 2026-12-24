import {synth,cues} from './synthesis.mjs'
const cache=new Map(),active=new Set(),last=new Map()
let generation=0,quietUntil=0
const victory='world-cup-ko.wav'
export function preloadFinish(ctx){return sample(ctx,victory)}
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
 const intro=featured?await sample(ctx,'pit-lane.mp3'):null
 const words=intro?[intro]:await Promise.all([args[0],'versus',args[1],'pick-winner'].map(id=>sample(ctx,id+'.mp3')))
 if(g!==generation)return
 let t=ctx.currentTime+.02
 for(const b of words)if(b){trigger(ctx,b,t,.85);t+=b.duration+.018}
 quietUntil=t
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
   effect(ctx,'windup',.53)
  }
 }
}
export function soundEvent(ctx,e){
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
 cues(e,last,(id,gain,rate)=>effect(ctx,id,(ctx.currentTime<quietUntil?.24:.78)*gain,rate))
}
