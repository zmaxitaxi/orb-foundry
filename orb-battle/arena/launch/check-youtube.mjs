// In-memory integration tests. Never contact a Google or Supabase endpoint.
import assert from 'node:assert/strict'
import youtube from './api/youtube.mjs'
process.env.ORB_REPORTS_KEY='ab'.repeat(32)
process.env.ORB_REPORTS_CLIENT_SECRET='test-client'
let blob=null,owner='owner',refreshes=0,expired=false,wrong=false
globalThis.fetch=async(url,options)=>{
 const {hostname,pathname}=new URL(url)
 if(hostname.endsWith('.supabase.co')){
  if(!owner)return Response.json({},{status:403})
  const body=JSON.parse(options.body)
  if(body.p_write)blob=body.p_blob
  return Response.json({owner,blob})
 }
 if(hostname==='oauth2.googleapis.com'){
  assert.equal(pathname,'/token')
  const args=Object.fromEntries(options.body)
  if(args.grant_type==='refresh_token'){
   assert.equal(args.refresh_token,'private-grant')
   refreshes++
   if(expired)return Response.json({error:'invalid_grant'},{status:400})
   return Response.json({access_token:'temporary'})
  }
  assert.ok(args.code_verifier)
  return Response.json({refresh_token:'private-grant',access_token:'temporary',scope:['yt-analytics.readonly','youtube.readonly'].map(s=>'https://www.googleapis.com/auth/'+s).join(' ')})
 }
 assert.equal(options.headers.Authorization,'Bearer temporary')
 assert.ok(!options.method||options.method==='GET')
 if(pathname.endsWith('/channels'))return Response.json({items:[{id:'channel',snippet:{title:wrong?'Personal':'OrbBattlegroundsSimulator'}}]})
 assert.equal(pathname,'/v2/reports')
 return Response.json({rows:[]})
}
let cookie
async function call(action,extra={},origin='https://orb-battle-ground.vercel.app'){
 const res={setHeader(name,value){if(name==='Set-Cookie')cookie=value.split(';')[0].split('=')[1]},status(n){this.statusCode=n;return this},json(data){return data}}
 const data=await youtube({method:'POST',headers:{origin,authorization:'Bearer fixture','content-type':'application/json'},body:{action,days:7,...extra},cookies:{'__Host-orb-link':cookie}},res)
 for(const secret of ['private-grant','temporary','test-client'])assert.ok(!JSON.stringify(data).includes(secret))
 return data
}
assert.equal((await call('start',{},'https://example.com')).error,'denied')
owner=null
assert.equal((await call('read')).error,'denied')
owner='owner'
const link=async()=>{
 const args=new URL((await call('start')).url).searchParams
 assert.equal(args.get('access_type'),'offline')
 assert.ok(args.get('scope').split(' ').every(s=>s.endsWith('.readonly')))
 return {code:'test',state:args.get('state')}
}
await link()
assert.equal((await call('complete',{state:'wrong',code:'test'})).error,'expired')
wrong=true
assert.equal((await call('complete',await link())).error,'channel')
assert.equal(blob,null)
wrong=false
assert.ok((await call('complete',await link())).daily)
assert.ok(blob&&!blob.includes('private-grant'))
assert.ok((await call('read')).daily)
assert.equal(refreshes,1)
owner='other'
assert.equal((await call('read')).error,'expired')
owner='owner';expired=true
assert.equal((await call('read')).error,'expired')
assert.equal((await call('forget')).connected,false)
assert.equal(blob,null)
console.log('Owner, origin, state, channel, encryption, refresh, expiration and disconnect passed')
