// Use the last verified dashboard snapshot if discovery is temporarily unavailable.
export async function releases(){
 try{
  const live=await fetch('/api/releases',{signal:AbortSignal.timeout(12000)})
  if(live.ok){
   const rows=await live.json()
   if(Array.isArray(rows))return rows
  }
 }catch{}
 const meta=n=>document.querySelector('meta[name=orb-'+n+']').content
 const snapshot=await fetch(meta('project')+'/rest/v1/rpc/orb_videos',{
  method:'POST',signal:AbortSignal.timeout(12000),headers:{apikey:meta('publishable-key'),'Content-Type':'application/json'},body:'{}'
 })
 if(!snapshot.ok)throw Error('Video list unavailable')
 return snapshot.json()
}
