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
 let intro=.065
 const end=ev.find(e=>e.type==='race-finish')?.time??Infinity
 function play(s,t,lane,gain,speed=1,voice=false,laser=false){
  const n=Math.floor(s.length/speed)
  for(let k=0,q=Math.round(t*hz)*2;k<n&&q<buf.length;k++,q+=2){
   if(q<0)continue
   const now=q/(2*hz)
   const duck=voice?1:Math.min(1,.34+Math.max(0,now-intro)*3.9)
   const tail=laser?Math.min(1,Math.max(0,(end-now)*10)):1
   const v=s[Math.floor(k*speed)]*gain*duck*tail*Math.min(1,k/28,(n-k)/300)
   const pan=(lane<0?0:lane===0?-.115:.115)+(laser?.26*Math.sin(k/hz*5.68):0)
   buf[q]+=v*(1-pan);buf[q+1]+=v*(1+pan)
  }
  return n/hz
 }
 for(const id of [args[0],'versus',args[1]])intro+=play(decode(id+'.mp3'),intro,-1,.77,1.025,true)+.025
 if(!ev.length)return intro
 play(synth('launch'),0,-1,1.23)
 const last=new Map()
 for(const e of ev){
  if(e.type.endsWith('-sun-start'))play(synth('windup'),e.time-1.24,+e.fighterId.at(-1),.65)
  if(e.type==='race-finish'){
   play(decode('world-cup-ko.wav'),e.time,-1,1.08,1,true)
   break
  }
  cues(e,last,(id,gain,rate,i)=>play(synth(id),e.time,i,gain,rate,false,id==='laser'))
 }
 // Short cross-channel reflections give the dry strikes a shared room.
 for(let j=0;j<buf.length;j++){
  if(j>2978)buf[j]+=.104*buf[(j-2978)^1]
  if(j>5184)buf[j]+=.064*buf[j-5184]
 }
 return intro
}
