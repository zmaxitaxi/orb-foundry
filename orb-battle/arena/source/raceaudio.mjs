import {racers} from './race.mjs'
// Short stereo mallets, material transients and a pitched glass tail. One score for live and MP4.
export function raceSound(e){
 const win=e.kind==='win',breaks=e.kind==='break',soft=e.kind==='wall',icon=racers[e.name][4]
 const length=Math.round(48000*(win?1.45:breaks?.55:soft?.096:.27))
 const left=new Float32Array(length),right=new Float32Array(length)
 const degree=[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,Math.floor(e.k/2))]
 const root=164.81*2**((degree+e.i*7)/12)
 const strength=Math.min(1,(e.hits||0)/20+e.k/26)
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
   const z=.45+strength*.55
   let timbre=0
   switch(icon){
    case 'fib':timbre=sin(f*1.5)*.44+(t>.055?sin(f*2,t-.055)*.68:0);break
    case 'phi':timbre=.42*sin(f*1.618)+.3*sin(f*2.618);break
    case '×2':timbre=t>.069?sin(f*2,t-.069)*.9:sin(f/2)*.5;break
    case 'x²':timbre=.31*(sin(f*.75)+sin(f*1.25)+sin(f*1.5));break
    case 'n!':timbre=.68*sin(f*2**(Math.min(4,Math.floor(t*48))*3/12));break
    case 'die':timbre=.86*noise*Math.exp(-95*(t%.038))+.4*sin(f*(e.roll||1));break
    case 'bolt':timbre=.58*sin(1220-3450*t)+click*.17;break
    case 'orbit':timbre=.5*sin(f*2+.016*f*Math.sin(t*69));break
    case 'drill':timbre=.5*(noise+sin(121+t*410))*(1+Math.sin(360*t));break
    case 'pack':timbre=.4*sin(f*1.25)+.43*sin(f*1.5);break
    case 'sun':timbre=.7*noise*Math.sin(26*t)+.46*sin(370+2050*t);break
    case 'grow':timbre=1.05*sin(138-62*strength-135*t);break
   }
   v=v*.76+z*timbre*Math.exp(-11*t)
  }
  left[i]=v*env*vol*(1-pan);right[i]=v*env*vol*(1+pan)
 }
 return e.song?piano(e,[left,right]):[left,right]
}

// Original arrangements, advanced by impacts rather than a background clock.
// [MIDI bass, right hand phrase]. A zero bass leaves room for the pickup.
const scores={
 elise:[[0,76,75,76,75,76,71,74,72],[45,69,60,64,69],[40,71,64,68,71],[45,72,64,76,75,76,75,76,71,74,72],[45,69,60,64,69],[40,71,64,72,71],[45,69,71,72,74],[48,76,67,77,76],[43,74,65,76,74],[45,72,64,74,72],[40,71,64,76,64,76,76]],
 joy:[[48,64,64,65,67],[43,67,65,64,62],[48,60,60,62,64],[43,64,62,62],[48,64,64,65,67],[43,67,65,64,62],[48,60,60,62,64],[48,62,60,60],[43,62,62,64,60],[43,62,64,65,64,60],[43,62,64,65,64,62],[43,60,62,55],[48,64,64,65,67],[43,67,65,64,62],[48,60,60,62,64],[48,62,60,60]],
 star:[[48,60,60,67,67],[41,69,69,67],[41,65,65,64,64],[43,62,62,60],[48,67,67,65,65],[48,64,64,62],[48,67,67,65,65],[48,64,64,62],[48,60,60,67,67],[41,69,69,67],[41,65,65,64,64],[43,62,62,60]],
 canon:[[38,66,62,69,74],[45,64,61,69,73],[47,62,59,66,71],[42,61,57,66,69],[43,59,55,62,67],[38,57,54,62,66],[43,59,55,62,67],[45,61,57,64,69],[38,74,73,71,69],[45,67,66,67,64],[47,66,64,62,61],[42,59,57,59,61],[43,62,61,59,57],[38,55,54,55,52],[43,55,59,62,67],[45,69,67,66,64]]
}
const melodies=Object.fromEntries(Object.entries(scores).map(([k,seq])=>[k,seq.flatMap(([bass,...keys])=>keys.map((key,j)=>({key,bass:j?0:bass})))]))
const samples=new Map()
function pianoKey(key){
 if(samples.has(key))return samples.get(key)
 const data=new Float32Array(68000),f=440*2**((key-69)/12)
 // Slightly stretched partials, a second unison string and a soft felt attack.
 for(const [j,a] of [1,.52,.27,.35,.14,.095,.1,.083,.067,.03,.035,.026].entries()){
  const h=j+1,w=2*Math.PI*f*h*Math.sqrt(1+.00012*h*h)/48000
  const decay=Math.exp(-(1.73+f*.00145+.24*j*j)/48000)
  let amp=a
  for(let i=0;i<data.length&&amp>.00005;i++,amp*=decay)data[i]+=amp*(Math.sin(w*i+h*h*.61)+.43*Math.sin(w*1.0015*i+h*.9)+.27*Math.sin(w*.9986*i+.77*h))
 }
 // Felt strike, soundboard resonances and three low-level room reflections.
 let seed=key,body=0
 for(let i=0;i<data.length;i++){
  const t=i/48000
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  body+=.19*(seed/2147483648-1-body)
  const strike=(body*.72+.23*Math.sin(795*t)+.15*Math.sin(1456*t))*Math.exp(-86*t)
  const direct=.128*(data[i]*(.8+.58*Math.exp(-32*t))+strike)*Math.min(1,i/94)
  data[i]=(direct+.104*(data[i-1333]||0)+.072*(data[i-2581]||0)+.077*(data[i-4327]||0))*Math.min(1,(data.length-i)/11000)
 }
 samples.set(key,data)
 return data
}
function piano(e,fx){
 const seq=melodies[e.song]
 if(!seq)return fx
 if(e.note==null&&e.kind!=='win'){for(const a of fx)for(let i=0;i<a.length;i++)a[i]*=.26;return fx}
 const win=e.kind==='win'
 const out=[new Float32Array(win?69600:68000),new Float32Array(win?69600:68000)]
 for(let j=0;j<2;j++)for(let i=0;i<fx[j].length;i++)out[j][i]+=fx[j][i]*(win?0:e.kind==='wall'?.2:.31)
 function key(k,gain,delay=0){
  const a=pianoKey(k)
  for(let j=0;j<2;j++){
   const v=gain*(e.i===j?1.1:.9)
   for(let i=0;i<a.length&&i+delay<out[j].length;i++)out[j][i+delay]+=v*a[i]
  }
 }
 if(win){
  const chord=e.song==='elise'?[45,52,57,60,64,69]:e.song==='canon'?[38,45,50,54,57,62]:[36,43,48,52,55,60]
  chord.forEach((v,i)=>key(v,.65,i*2760))
 }else if(e.note!=null){
  const {key:k,bass}=seq[e.note%seq.length]
  key(k,1)
  if(bass){key(bass,.57);key(bass+7,.27,1160)}
  if(e.k>=5&&e.kind==='break')key(k+12,.22,240)
 }
 return out
}
