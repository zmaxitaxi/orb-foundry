import {publicVideos} from '../lib/video-index.mjs'
import {createCipheriv,createDecipheriv,createHash,randomBytes} from 'node:crypto'

const site='https://orb-battle-ground.vercel.app'
const client_id='1097870337625-vq9pj7b84h6ulvdgmqlp58ipbhlrttk0.apps.googleusercontent.com'
const redirect_uri=site+'/admin'
const scopes=['yt-analytics.readonly','youtube.readonly'].map(x=>'https://www.googleapis.com/auth/'+x)
const cookie='__Host-orb-link'
const rpc='https://mejuirkrhehkmpjyzeps.supabase.co/rest/v1/rpc/orb_report_grant'
const apikey='sb_publishable_Rc4pqu5rjeYujpuo_Ogt1A_l7Lhk_Sn'
const random=()=>randomBytes(32).toString('base64url')
const key=()=>Buffer.from(process.env.ORB_REPORTS_KEY.trim(),'hex')
function seal(context,data){
 const nonce=randomBytes(12),c=createCipheriv('aes-256-gcm',key(),nonce)
 c.setAAD(Buffer.from(context))
 return Buffer.concat([nonce,c.update(JSON.stringify(data),'utf8'),c.final(),c.getAuthTag()]).toString('base64url')
}
function open(context,blob){
 const b=Buffer.from(blob,'base64url'),c=createDecipheriv('aes-256-gcm',key(),b.subarray(0,12))
 c.setAAD(Buffer.from(context))
 c.setAuthTag(b.subarray(-16))
 return JSON.parse(Buffer.concat([c.update(b.subarray(12,-16)),c.final()]).toString())
}
const post=(headers,body)=>({method:'POST',headers,body,redirect:'error',signal:AbortSignal.timeout(10000)})
async function google(path,args,access){
 const host=path==='reports'?'https://youtubeanalytics.googleapis.com/v2/':'https://www.googleapis.com/youtube/v3/'
 const res=await fetch(host+path+'?'+new URLSearchParams(args),{
  headers:{Authorization:'Bearer '+access},redirect:'error',signal:AbortSignal.timeout(10000)
 })
 if(!res.ok)throw Error()
 return res.json()
}
async function exchange(params){
 const body=new URLSearchParams({client_id,client_secret:process.env.ORB_REPORTS_CLIENT_SECRET.trim(),...params})
 const response=await fetch('https://oauth2.googleapis.com/token',post({'Content-Type':'application/x-www-form-urlencoded'},body))
 const result=await response.json()
 if(result.error==='invalid_grant')return null
 if(!response.ok||!result.access_token)throw Error()
 return result
}
async function reports(access,channel,days){
 const date=n=>new Date(Date.now()-86400000*n).toISOString().slice(0,10)
 const query={ids:'channel==MINE',startDate:date(days),endDate:date(1),metrics:'views,estimatedMinutesWatched,averageViewDuration,likes,subscribersGained'}
 const [daily,top]=await Promise.all([google('reports',{...query,dimensions:'day',sort:'day'},access),
  google('reports',{...query,dimensions:'video',sort:'-views',maxResults:10},access)])
 const ids=top.rows?.map(r=>r[0])||[]
 const videos=ids.length?(await google('videos',{part:'snippet',id:ids.join(','),fields:'items(id,snippet/title)'},access)).items:[]
 return {channel,query,daily,top,videos}
}
export default async function youtube(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const reply=(data,status=200)=>res.status(status).json(data)
 const auth=req.headers.authorization
 if(req.method!=='POST'||req.headers.origin!==site||!auth?.startsWith('Bearer ')||
    !req.headers['content-type']?.startsWith('application/json'))return reply({error:'denied'},403)
 const {action,days,code,state}=req.body||{}
 if(!['start','complete','read','forget'].includes(action)||![7,30,90].includes(days))return reply({error:'request'},400)
 const grant=async data=>{
  const r=await fetch(rpc,post({apikey,Authorization:auth,'Content-Type':'application/json'},JSON.stringify(data)))
  if([401,403].includes(r.status))return null
  if(!r.ok)throw Error()
  return r.json()
 }
 try{
  const record=await grant({})
  if(!record?.owner)return reply({error:'denied'},403)
  const {owner,blob}=record
  const stateCookie=value=>res.setHeader('Set-Cookie',cookie+'='+value+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age='+(value?600:0))
  const save=async value=>{
   const saved=await grant({p_write:true,p_blob:value})
   if(saved?.owner!==owner||saved.blob!==value)throw Error()
  }
  if(action==='forget'){
   stateCookie('')
   await save(null)
   return reply({connected:false})
  }
  if(action==='start'){
   const nonce=random(),verifier=random()
   stateCookie(seal('link:'+owner,{nonce,verifier,until:Date.now()+600000}))
   const params=new URLSearchParams({client_id,redirect_uri,response_type:'code',access_type:'offline',
    prompt:'select_account consent',include_granted_scopes:'false',scope:scopes.join(' '),state:nonce,
    code_challenge_method:'S256',code_challenge:createHash('sha256').update(verifier).digest('base64url')})
   return reply({url:'https://accounts.google.com/o/oauth2/v2/auth?'+params})
  }
  const context='reports:'+owner
  let previous,token
  if(action==='complete'){
   stateCookie('')
   let flow
   try{flow=open('link:'+owner,req.cookies[cookie])}catch{return reply({error:'expired'},400)}
   if(state!==flow.nonce||flow.until<Date.now()||typeof code!=='string'||!code||code.length>4096)return reply({error:'expired'},400)
   token=await exchange({grant_type:'authorization_code',code,redirect_uri,code_verifier:flow.verifier})
   if(!token?.refresh_token||!scopes.every(s=>token.scope?.split(' ').includes(s)))return reply({error:'consent'},400)
  }else{
   if(!blob)return reply({connected:false})
   try{previous=open(context,blob)}catch{return reply({error:'expired'},400)}
   token=await exchange({grant_type:'refresh_token',refresh_token:previous.refresh})
   if(!token)return reply({error:'expired'},400)
  }
  const channel=await google('channels',{part:'snippet,contentDetails',mine:true,fields:'items(id,snippet/title,contentDetails/relatedPlaylists/uploads)'},token.access_token)
  const current=channel.items?.[0]
  if(!current?.id||(previous?current.id!==previous.id:current.snippet.title!=='OrbBattlegroundsSimulator'))return reply({error:'channel'},400)
  if(!previous)await save(seal(context,{id:current.id,refresh:token.refresh_token}))
  const sync=async()=>{
   if(!current.contentDetails?.relatedPlaylists?.uploads)return null
   const entries=await publicVideos((path,args)=>google(path,args,token.access_token),current)
   const saved=await fetch(rpc.replace(/orb_report_grant$/,'orb_update_videos'),post({
    apikey,Authorization:auth,'Content-Type':'application/json'
   },JSON.stringify({p_entries:entries})))
   return saved.ok?entries:null
  }
  const [data,matches]=await Promise.all([reports(token.access_token,channel,days),sync().catch(()=>null)])
  return reply({...data,matches})
 }catch{return reply({error:'unavailable'},502)}
}
