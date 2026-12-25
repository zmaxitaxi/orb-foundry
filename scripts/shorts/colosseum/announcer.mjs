// Shared by the browser, local command line and offline video export.
import bank from './bank.mjs'
export const sampleRate=24000
export const fighters=Object.keys(bank).filter(k=>k!=='vs'&&k!=='pick')
const ids=new Map(fighters.flatMap(k=>[k,bank[k].name].map(name=>[name.toLowerCase(),k])))
const sounds=new Map()
function resolve(name){
 const id=ids.get(String(name).trim().toLowerCase())
 if(!id)throw Error('Unknown Orb Battle fighter '+name)
 return id
}
function samples(key){
 if(!sounds.has(key)){
  const b=atob(bank[key].pcm),a=new Int16Array(b.length/2)
  for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i*2)|(b.charCodeAt(i*2+1)<<8)
  sounds.set(key,a)
 }
 return sounds.get(key)
}
export function cues(left,right){
 const keys=[resolve(left),'vs',resolve(right),'pick']
 let at=1200
 return keys.map((id,i)=>{
  const pcm=samples(id),start=at
  at+=pcm.length+[480,0,3120,0][i]
  return {id,start,pcm}
 })
}
export function announce(left,right){
 const clips=cues(left,right),end=clips.at(-1)
 const out=new Int16Array(end.start+end.pcm.length)
 for(const q of clips)out.set(q.pcm,q.start)
 return out
}
export function wave(left,right){
 const a=announce(left,right),b=new Uint8Array(44+a.byteLength),d=new DataView(b.buffer)
 const str=(offset,s)=>b.set(new TextEncoder().encode(s),offset)
 const put=(off,v)=>d.setUint32(off,v,true)
 str(0,'RIFF');put(4,b.length-8);str(8,'WAVEfmt ');put(16,16);put(20,65537)
 put(24,sampleRate);put(28,2*sampleRate);put(32,16*65536+2);str(36,'data');put(40,a.byteLength)
 for(let j=0;j<a.length;j++)d.setInt16(44+j*2,a[j],true)
 return b
}
