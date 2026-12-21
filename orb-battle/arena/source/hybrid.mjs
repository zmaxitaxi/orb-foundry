import {takes} from './takes.mjs'
const samples=new Map()
// Relative bed level and target peak-window RMS. Preserve pitched accents.
const trim={Ember:[.22,.148],Wisp:[.28,.224],Pack:[.57,.203],Nimbus:[.53,.205],
 Toot:[.38,.149],Mist:[.46,.183],Hiss:[.66,.123],Buzz:[.52,.164],Drift:[.56,.159]}
export const haveTakes=Object.keys(takes).length>0
// The recording runs once across the wind-up and the attack. Keep live impacts event-driven.
export function mixTake(e,stereo){
 if(e.hybrid===false||!Object.hasOwn(takes,e.name))return stereo
 const {name,kind}=e
 if(kind==='unleash'){
  const gain=trim[name][0]
  for(const ch of stereo)for(let i=0;i<ch.length;i++)ch[i]*=gain
 }
 if(kind!=='ultimate')return stereo
 if(!samples.has(name)){
  const bytes=atob(takes[name]),source=new Float32Array(bytes.length/2)
  let peak=.01,high=0,total=0
  for(let i=0;i<source.length;i++){
   const v=((bytes.charCodeAt(i*2)|bytes.charCodeAt(i*2+1)<<8)<<16>>16)/32768
   source[i]=v
   peak=Math.max(peak,Math.abs(v))
   total+=v*v-(i>=4800?source[i-4800]**2:0)
   high=Math.max(high,total)
  }
  const gain=Math.min(.81/peak,trim[name][1]/Math.sqrt(high/4800))
  samples.set(name,source.map(v=>v*gain))
 }
 const pcm=samples.get(name),len=pcm.length,pan=(e.x-450)/1250
 return stereo.map((ch,k)=>{
  const dst=new Float32Array(len)
  for(let i=0;i<len;i++){
   const q=i/len,side=k?1:-1
   const pos=pan*(1-q)+(['Ember','Toot','Buzz'].includes(name)?.41*Math.sin(6.28*q-1.5):0)
   dst[i]=pcm[i]*Math.sqrt(.5+side*.5*pos)+(ch[i]||0)*.5
  }
  return dst
 })
}
