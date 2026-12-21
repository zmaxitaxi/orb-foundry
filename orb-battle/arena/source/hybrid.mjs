import {takes} from './takes.mjs?v=119'
const samples=new Map()
// Relative synthesized bed and RMS over the loudest 100 ms of the finale.
const trim={Ember:[.22,.148],Wisp:[.28,.224],Pack:[.57,.203],Nimbus:[.53,.205],
 Toot:[.38,.149],Mist:[.46,.183],Hiss:[.66,.123],Buzz:[.52,.164],Drift:[.56,.159],
 Rift:[.36,.205],Halo:[.52,.126],Thud:[.43,.176],Scope:[.52,.15],Doze:[.63,.113],
 Rivet:[.47,.164],Prism:[.71,.103],Chime:[.41,.112],Bang:[.5,.145],Zenith:[.64,.175],
 Dune:[.44,.162],Lance:[.6,.151],Grove:[.52,.165],Crypt:[.46,.185],Flare:[.58,.124]}
export const haveTakes=Object.keys(takes).length>0
function sample(key){
 if(!samples.has(key)){
  const bytes=atob(takes[key]),source=new Float32Array(bytes.length/2)
  let peak=.0001,high=0,total=0
  for(let i=0;i<source.length;i++){
   const v=((bytes.charCodeAt(i*2)|bytes.charCodeAt(i*2+1)<<8)<<16>>16)/32768
   source[i]=v
   peak=Math.max(peak,Math.abs(v))
   total+=v*v-(i>=4800?source[i-4800]**2:0)
   high=Math.max(high,total)
  }
  const gain=Math.min(4.4/peak,1/Math.sqrt(high/4800))
  samples.set(key,source.map(v=>v*gain))
 }
 return samples.get(key)
}
export function mixTake(e,stereo){
 if(!haveTakes||e.hybrid===false)return stereo
 const {name,kind,n=0,i=0,value=0}=e
 const [bed,rms]=trim[name]||[.52,.167]
 if(kind==='unleash'&&Object.hasOwn(takes,name))return stereo.map(ch=>ch.map(v=>v*bed))
 let key=name,level=rms,dry=.53,speed=1
 const variant=Math.abs((n*17+i*7+Math.floor(n/7))%29)
 if(kind==='bank'||kind==='hit'||kind==='clack'){
  const hit=kind==='hit',shell=kind==='clack',weight=Math.min(1,value/16)
  key=kind+(hit?(value>=13?2:value>=6?1:0):variant%(shell?2:3))
  level=hit?.059+.074*weight:shell?.052:.046
  dry=hit?.57:.42
  speed=1+(variant-14)*.005+(hit?.09-.18*weight:i*.06)
 }else if(kind==='cast'||name==='Foil'&&kind==='swing'||name==='Halo'&&kind==='moon'){
  key=name+'.cast'
  level=['Halo','Doze','Chime','Buzz','Prism','Drift','Hiss','Nova'].includes(name)?.064:.096
  speed=1+(variant-14)*.003
  dry=['Rift','Crypt','Bang'].includes(name)?.35:.51
 }else if(kind==='releaseBoss'){
  key=name+'.release';level=.17;dry=.58
 }else if(kind==='molten'){
  key='Sol.phase';level=.18;dry=.43
 }else if(kind!=='ultimate')return stereo
 if(!Object.hasOwn(takes,key))return stereo
 const pcm=sample(key),len=Math.ceil(pcm.length/speed),pan=Math.max(-.52,Math.min(.52,((e.x??450)-450)/1250))
 const sweep=kind==='ultimate'&&['Ember','Toot','Buzz','Rift','Fold','Vortex','Reef','Rime','Sol'].includes(name)
 return stereo.map((ch,k)=>{
  const dst=new Float32Array(Math.max(len,ch.length))
  for(let i=0;i<dst.length;i++){
   const q=i/len,pos=pan*(1-Math.min(q,1))+(sweep?.41*Math.sin(6.28*q-1.5):0)
   const p=i*speed,j=p|0,v=(pcm[j]||0)*(1-p+j)+(pcm[j+1]||0)*(p-j)
   dst[i]=v*level*Math.sqrt(.5+(k?1:-1)*.5*pos)+(ch[i]||0)*dry
  }
  return dst
 })
}
