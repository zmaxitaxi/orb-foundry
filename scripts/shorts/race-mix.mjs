import {raceCall} from './race-call.mjs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {ids} from '../../orb-battle/arena/racer-lab/ids.mjs'
const hz=48000
const cache=new Map()
function decode(file){
 if(cache.has(file))return cache.get(file)
 const b=execFileSync('ffmpeg',['-v','error','-nostdin','-i',fileURLToPath(new URL('../../orb-battle/arena/racer-lab/race-audio/'+file,import.meta.url)),'-t','6','-ac','1','-ar','48000','-f','f32le','-'],{maxBuffer:2000000})
 let s=new Float32Array(b.buffer,b.byteOffset,b.length/4),peak=0
 for(let v of s)peak=Math.max(peak,Math.abs(v))
 if(!peak)throw Error('Silent sample '+file)
 s=s.map(v=>v/peak)
 let start=s.findIndex(v=>Math.abs(v)>.016),end=s.findLastIndex(v=>Math.abs(v)>.012)
 s=s.subarray(Math.max(0,start-1200),end+2600)
 cache.set(file,s);return s
}
import {synth,cues} from '../../orb-battle/arena/racer-lab/synthesis.mjs'
export function mix(buf,ev,args){
 if(!args.slice(0,2).every(id=>ids.includes(id)))throw Error('Unknown racer')
 const {voice}=raceCall(args)
 const intro=voice.length/hz
 const end=ev.find(e=>e.type==='race-finish')?.time??Infinity
 function play(s,t,lane,gain,speed=1,laser=false){
  const n=Math.floor(s.length/speed)
  for(let k=0,q=Math.round(t*hz)*2;k<n&&q<buf.length;k++,q+=2){
   if(q<0)continue
   const now=q/(2*hz)

   const tail=laser?Math.min(1,Math.max(0,(end-now)*10)):1
   const v=s[Math.floor(k*speed)]*gain*tail*Math.min(1,k/28,(n-k)/300)
   const pan=(lane<0?0:lane===0?-.115:.115)+(laser?.26*Math.sin(k/hz*5.68):0)
   buf[q]+=v*(1-pan);buf[q+1]+=v*(1+pan)
  }
  return n/hz
 }
 play(synth('launch'),0,-1,1.23)
 const last=new Map()
 for(const e of ev){
  if(e.type==='race-phase')continue
  if(e.type.endsWith('-sun-start'))play(synth('windup'),e.time-1.24,+e.fighterId.at(-1),.65)
  if(e.type==='race-finish'){
   play(decode('world-cup-ko.wav'),e.time, -1,.63)
   break
  }
  cues(e,last,(id,gain,rate,i)=>play(synth(id),e.time,i,gain,rate,id==='laser'))
 }
 // Short cross-channel reflections give the dry strikes a shared room.
 for(let j=0;j<buf.length;j++){
  if(j>2978)buf[j]+=.043*buf[(j-2978)^1]
  if(j>5184)buf[j]+=.022*buf[j-5184]
 }
 // Keep the announcer and upgrade stings out of the strike reflections.
 for(let j=0;j<buf.length;j++)buf[j]=.78*Math.tanh(buf[j]*1.4)
 for(const e of ev)if(e.type==='race-phase'&&e.time<end){
  play(decode('phase'+e.level+'.wav'),Math.ceil(e.time*60-1e-6)/60,-1,e.level===2?.235:.266)
 }
 assertIntro(end, intro)
 for(let i=0;i<buf.length;i+=2){
  const gain=.24+.76*Math.min(1,Math.max(0,(i/2-voice.length)/16800))
  for(let ch=0;ch<2;ch++){
   const mixed=buf[i+ch]*gain+(voice[i/2]||0)
   buf[i+ch]=Math.max(-.96,Math.min(.96,mixed))
  }
 }
 return intro
}
function assertIntro(finish,seconds){
 if(finish<=seconds+.35)throw Error('Race ends during announcement')
}
