import {racers} from './race.mjs'
// Short stereo mallets, material transients and a pitched glass tail. One score for live and MP4.
export function raceSound(e){
 const win=e.kind==='win',breaks=e.kind==='break',soft=e.kind==='wall',icon=racers[e.name][4]
 const length=Math.round(48000*(win?1.45:breaks?.55:soft?.096:.27))
 const left=new Float32Array(length),right=new Float32Array(length)
 const degree=[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,Math.floor(e.k/2))]
 const root=164.81*2**((degree+e.i*7)/12)
 const index=Object.keys(racers).indexOf(e.name)
 let seed=e.n+9829,last=0
 const pan=e.i?.38:-.38,vol=soft?.085:e.kind==='tap'?.18:.32
 for(let i=0;i<length;i++){
  const t=i/48000,env=Math.min(1,t*640,(length-i)/610)
  const sin=(hz,u=t)=>Math.sin(6.2831853*hz*u)
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const noise=seed/2147483648-1,click=noise-last
  last=noise
  let v=0
  if(win){
   for(const [k,hz] of [329.63,415.3,493.88,659.26,987.77].entries()){
    const u=t-k*.098
    if(u>=0)v+=(sin(hz,u)+.28*sin(hz*2,u))*Math.exp(-u*4)*Math.min(1,u*200)*.62
   }
  }else if(soft)v=(sin(710+e.i*260+180*Math.exp(-60*t))+click*.25)*Math.exp(-52*t)
  else{
   const f=root*(e.kind==='orbit'?2:e.kind==='tap'?.75:1)
   const note=sin(f)+.31*sin(f*(2+index*.11))+.11*sin(f*4.02)
   v=note*Math.exp(-t*(14+index*.85))+.58*sin(97+145*Math.exp(-48*t))*Math.exp(-23*t)
   v+=click*Math.exp(-t*92)*.35
   if(breaks){
    v+=.74*sin(74+67*Math.exp(-18*t))*Math.exp(-11*t)
    v+=.55*noise*Math.exp(-t*24)
    for(let j=0;j<4;j++){
     const u=t-j*.029
     if(u>0)v+=.24*sin(f*[2,3,4,6][j],u)*Math.exp(-u*17)
    }
   }
   if(icon==='bolt'||icon==='sun')v+=sin(1200-2200*t)*Math.exp(-19*t)*.25
   if(icon==='drill'||icon==='die')v+=noise*Math.exp(-32*t)*.48
   if(icon==='phi'||icon==='orbit')v+=sin(f*3)*Math.exp(-12*t)*.22
  }
  left[i]=v*env*vol*(1-pan);right[i]=v*env*vol*(1+pan)
 }
 return [left,right]
}
