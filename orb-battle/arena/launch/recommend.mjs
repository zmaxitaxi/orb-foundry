// Recommendations stay in the current tab. Never store full configs, seeds or accounts.
function features(c){
 return {
  orbs:[...new Set([c.a||c.racer0,c.b||c.racer1])],
  format:c.racer0?(c.layers?'Custom':c.course||'Classic'):c.mode==='relay'?'Team relay':'Duel'
 }
}
const weights={finish:2,skip:-2,like:4,save:5,remix:5,less:-9,seen:0}
const valid=e=>e&&Array.isArray(e.orbs)&&e.orbs.length<=2&&Array.isArray(e.signals)&&e.signals.every(k=>Object.hasOwn(weights,k))
export function recommendations(game,env=globalThis){
 const key='orb.recommend.'+game
 let history=[],off=false
 const locked=!!env.navigator?.globalPrivacyControl||env.navigator?.doNotTrack==='1'
 let blocked=locked
 try{
  blocked||=env.localStorage.getItem('orb.metrics')==='off'
  off=env.localStorage.getItem(key+'.off')==='1'
 }catch{}
 try{
  const data=JSON.parse(env.sessionStorage.getItem(key))
  if(Array.isArray(data))history=data.filter(valid).slice(0,60)
 }catch{}
 const active=()=>!blocked&&!off
 function persist(){
  try{
   if(history.length)env.sessionStorage.setItem(key,JSON.stringify(history))
   else env.sessionStorage.removeItem(key)
  }catch{}
 }
 function clear(){history=[];persist()}
 if(!active())clear()
 function enable(value){
  off=!value
  if(off)clear()
  try{
   if(off)env.localStorage.setItem(key+'.off','1')
   else env.localStorage.removeItem(key+'.off')
  }catch{}
 }
 function record(row,signal){
  if(!active())return
  const old=history.find(e=>e.id===row.id)
  const signals=new Set(old?.signals)
  if(signal==='unlike')signals.delete('like')
  else{
   if(signal==='finish')signals.delete('skip')
   if(signal==='skip'&&signals.has('finish'))return
   signals.add(signal)
  }
  history=[{id:row.id,...features(row.config),signals:[...signals]},...history.filter(e=>e!==old)].slice(0,60)
  persist()
 }
 // Select one next item at a time so back/forward navigation never changes.
 function pick(queue,recent=[]){
  if(!active()||queue.length<2)return 0
  const interest=new Map(),formats=new Map(),seen=new Set()
  history.forEach((entry,i)=>{
   seen.add(entry.id)
   const weight=(entry.signals.includes('less')?-9:Math.min(7,entry.signals.reduce((n,s)=>n+weights[s],0)))*.94**i
   for(const name of entry.orbs)interest.set(name,(interest.get(name)||0)+weight)
   formats.set(entry.format,(formats.get(entry.format)||0)+weight)
  })
  const prior=recent.map(row=>features(row.config))
  let best=-Infinity,at=0
  queue.forEach((row,i)=>{
   const {orbs,format}=features(row.config)
   // Discovery order breaks ties. Bound popularity so a new creator can surface.
   let score=Math.min(1.5,Math.log1p(row.likes||0)*.4)-(seen.has(row.id)?24:0)
   score+=Math.tanh((formats.get(format)||0)/10)
   for(const name of orbs)score+=4*Math.tanh((interest.get(name)||0)/5)
   prior.forEach((p,j)=>{
    const shared=orbs.filter(n=>p.orbs.includes(n)).length
    if(shared)score-=(shared===orbs.length?8:1.6)/(j+1)
    if(row.ref&&row.ref===recent[j].ref)score-=2/(j+1)
   })
   if(score>best){best=score;at=i}
  })
  return at
 }
 return {active,blocked,clear,enable,record,pick,hasHistory:()=>history.length>0}
}
