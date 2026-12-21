// Loaded only when Saved opens on a configured deployment.
import {createClient} from './supabase.mjs'

function checked({data,error}){
 if(error)throw error
 return data
}
function canonical(config){
 const q=new URLSearchParams(config)
 q.sort()
 return q.toString()
}
function entry({id,config,created_at,result}){
 const type=config.mode==='race'?config.course:config.mode==='long'?'Long form':config.mode==='relay'?'Team relay':'Duel'
 return {id,type,result,date:Date.parse(created_at),query:String(new URLSearchParams(config))}
}

export function studioCloud({project,publicKey,build,callback}){
 const db=createClient(project,publicKey,{auth:{flowType:'pkce',detectSessionInUrl:false}})
 let callbackTask=callback?db.auth.exchangeCodeForSession(callback):null
 let refresh
 db.auth.onAuthStateChange(event=>{
  if(event==='SIGNED_OUT'||event==='SIGNED_IN')setTimeout(()=>refresh?.(),0)
 })
 function mount(options){
  const {panel,active,racing,local,display,notify}=options
  const game=racing?'race':'battle'
  let owner,remote=[],cloudView=false,epoch=0
  const current=n=>active()&&epoch===n
  const button=(label,handler,primary=false)=>{
   const b=document.createElement('button')
   b.textContent=label
   b.onclick=handler
   if(primary)b.className='primaryCloud'
   return b
  }
  const label=(title,description)=>{
   const copy=document.createElement('div')
   const heading=document.createElement('strong')
   heading.textContent=title
   const info=document.createElement('p')
   info.textContent=description
   copy.append(heading,info)
   return copy
  }
  async function run(work){
   const n=++epoch
   panel.setAttribute('aria-busy','true')
   panel.querySelectorAll('button').forEach(b=>b.disabled=true)
   try{await work(n)}
   catch{
    if(!current(n))return
    display()
    panel.replaceChildren(label('Cloud unavailable','Your browser saves are safe.'),button('Retry',load))
    if(owner)panel.append(button('Sign out',logout))
   }finally{
    if(current(n))panel.removeAttribute('aria-busy')
   }
  }
  const logout=()=>run(async()=>{
   checked(await db.auth.signOut({scope:'local'}))
   if(active())load()
  })
  const login=()=>run(async()=>{
   const redirectTo=location.origin+location.pathname+'?saved=1'+(racing?'&mode=race':'')
   checked(await db.auth.signInWithOAuth({provider:'google',options:{redirectTo}}))
  })
  function paint(){
   const existing=new Set(remote.map(item=>canonical(item.query)))
   const missing=[]
   for(const item of local()){
    const key=canonical(item.query)
    if(!existing.has(key)){
     missing.push({user_id:owner.id,game,engine_version:build,config:Object.fromEntries(new URLSearchParams(item.query)),result:item.result})
     existing.add(key)
    }
   }
   const toggle=button(cloudView?'This browser':'Cloud ('+remote.length+')',()=>{
    cloudView=!cloudView
    paint()
   })
   const name=button(owner.name,()=>{
    const value=window.prompt('Display name',owner.name)?.trim()
    if(!value||value===owner.name)return
    if(value.length>40||/[\x00-\x1f\x7f]/.test(value))return notify('Choose a name of 1–40 characters.')
    run(async n=>{
     const profiles=db.from('orb_profiles')
     checked(await (owner.profile?profiles.update({display_name:value}).eq('user_id',owner.id):profiles.insert({user_id:owner.id,display_name:value})))
     if(current(n))load()
    })
   })
   name.className='profileName'
   name.title='Edit display name'
   name.setAttribute('aria-label','Edit display name for '+owner.name)
   const identity=label('',owner.email)
   identity.firstChild.replaceWith(name)
   panel.replaceChildren(identity,toggle)
   if(missing.length){
    const sync=button('Back up '+missing.length,()=>run(async n=>{
     checked(await db.from('orb_replays').insert(missing))
     if(current(n)){
      notify('Replays backed up')
      cloudView=true
      load()
     }
    }),true)
    sync.title='Copy unsynced '+(racing?'races':'battles')+' from this browser to your private library'
    panel.append(sync)
   }
   panel.append(button('Sign out',logout))
   display(cloudView?remote:undefined,item=>{
    if(panel.hasAttribute('aria-busy')||!window.confirm('Remove this cloud copy? Browser saves will stay on this device.'))return
    run(async n=>{
     checked(await db.from('orb_replays').delete().eq('user_id',owner.id).eq('id',item.id))
     if(current(n))load()
    })
   })
  }
  function load(){
   if(!active())return
   return run(async n=>{
    display()
    panel.textContent='Checking cloud saves…'
    if(callbackTask){
     const task=callbackTask
     callbackTask=null
     checked(await task)
    }
    const {session}=checked(await db.auth.getSession())
    if(!current(n))return
    if(!session){
     owner=null
     cloudView=false
     panel.replaceChildren(label('Private backup','Access your replays on other devices.'),button('Continue with Google',login,true))
     return
    }
    const {user}=checked(await db.auth.getUser())
    if(!current(n))return
    if(owner?.id!==user.id)cloudView=!local().length
    owner={id:user.id,email:user.email}
    const profile=checked(await db.from('orb_profiles').select('display_name').eq('user_id',user.id).maybeSingle())
    if(!current(n))return
    owner.name=profile?.display_name||user.user_metadata?.full_name||'My account'
    owner.profile=!!profile
    const rows=[]
    for(;;){
     const batch=checked(await db.from('orb_replays').select('id,config,result,created_at')
      .eq('user_id',user.id).eq('game',game).eq('engine_version',build)
      .order('created_at',{ascending:false}).order('id',{ascending:false}).range(rows.length,rows.length+99))
     if(!current(n))return
     rows.push(...batch)
     if(batch.length<100)break
    }
    remote=rows.map(entry)
    if(!remote.length)cloudView=false
    paint()
   })
  }
  refresh=load
  load()
 }
 return {mount}
}
