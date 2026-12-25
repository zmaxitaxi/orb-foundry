// Loaded on an explicit save or when Saved opens on a configured deployment.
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

// Share the auth lock with signed-in analytics on this page.
let client
export function studioClient(project,publicKey){
 return client??=createClient(project,publicKey,{auth:{flowType:'pkce',detectSessionInUrl:false}})
}

export function studioCloud({project,publicKey,build,callback}){
 const db=studioClient(project,publicKey)
 let callbackTask=callback?db.auth.exchangeCodeForSession(callback):null
 let refresh
 // Only new, explicit saves enter the queue. A different signed-in account
 // never sees or uploads pending items from another account.
 const prefix='orb-sync.v1.'+build+'.'
 const pending=id=>prefix+id+'.'
 let flushing=Promise.resolve()
 function flush(id){
  const run=async()=>{
   for(const key of Object.keys(localStorage).filter(k=>k.startsWith(pending(id)))){
    const raw=localStorage.getItem(key)
    if(!raw)continue
    const row=JSON.parse(raw)
    if(row.user_id!==id||row.engine_version!==build)continue
    const {error}=await db.from('orb_replays').insert([row])
    if(error&&error.code!=='23505')throw error
    localStorage.removeItem(key)
   }
  }
  flushing=flushing.then(run,run)
  return flushing
 }
 async function save(racing,record){
  const {session}=checked(await db.auth.getSession())
  if(!session)return false
  const user_id=session.user.id,id=crypto.randomUUID()
  const row={user_id,id,game:racing?'race':'battle',engine_version:build,
   config:Object.fromEntries(new URLSearchParams(record.query)),result:record.result}
  localStorage.setItem(pending(user_id)+id,JSON.stringify(row))
  await flush(user_id)
  refresh?.()
  return true
 }
 window.addEventListener('online',async()=>{
  try{
   const {data:{session}}=await db.auth.getSession()
   if(session){await flush(session.user.id);refresh?.()}
  }catch{/* Saved also retries pending entries. */}
 })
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
  const login=()=>run(()=>signIn(racing))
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
   const details=document.createElement('details')
   details.className='accountPolicies'
   const summary=document.createElement('summary')
   summary.textContent='Account & privacy'
   const info=document.createElement('p')
   info.innerHTML='New saves sync automatically. Guest saves stay here until you back them up. <a href="https://orb-battle-ground.vercel.app/privacy" target="_blank" rel="noopener">Privacy</a> · <a href="https://orb-battle-ground.vercel.app/terms" target="_blank" rel="noopener">Terms</a>'
   const erase=button('Delete account',()=>{
    if(window.prompt('Permanently delete your Orb Studio account, profile and all cloud replays for both games? Your creator profile, follows, posts, likes and votes will also be deleted. Browser saves and your Google account will stay. Type DELETE to confirm.')!=='DELETE')return
    run(async n=>{
     const {user}=checked(await db.auth.getUser())
     if(user.id!==owner.id)throw Error('Account changed')
     checked(await db.rpc('delete_orb_account'))
     for(const k of Object.keys(localStorage))if(k.startsWith(pending(user.id)))localStorage.removeItem(k)
     await db.auth.signOut({scope:'local'})
     notify('Account deleted. Browser saves kept.')
     if(current(n))load()
    })
   })
   erase.className='deleteAccount'
   details.append(summary,info,erase)
   panel.append(details)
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
     const google=button('Continue with Google',login,true)
     google.classList.add('savedGoogle')
     panel.replaceChildren(label('Sync your replays','Sign in to save across devices and vote for matchups.'),google)
     const policies=document.createElement('small')
     policies.className='accountPolicies'
     policies.innerHTML='Accounts are for ages 13 and up. By signing in, you agree to the <a href="https://orb-battle-ground.vercel.app/terms" target="_blank" rel="noopener">Terms</a> and acknowledge the <a href="https://orb-battle-ground.vercel.app/privacy" target="_blank" rel="noopener">Privacy Policy</a>.'
     panel.append(policies)
     return
    }
    const {user}=checked(await db.auth.getUser())
    if(!current(n))return
    if(owner?.id!==user.id)cloudView=!local().length
    owner={id:user.id,email:user.email}
    await flush(user.id)
    if(!current(n))return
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
 async function signIn(racing,home=false){
  const redirectTo=location.origin+(home?"/":location.pathname)+'?saved=1'+(racing?'&mode=race':'')
  checked(await db.auth.signInWithOAuth({provider:'google',options:{redirectTo}}))
 }
 async function poll(game,week,pick){
  return checked(await db.rpc('orb_poll',{p_game:game,p_week:week,p_pick:pick}))
 }
 const observe=fn=>db.auth.onAuthStateChange((event,session)=>fn(session?.user))
 const user=async()=>checked(await db.auth.getSession()).session?.user
 const call=async(name,args)=>checked(await db.rpc(name,args))
 const dashboardAccess=()=>call('orb_dashboard_access',{})
 const discover=(p_game,p_sort,p_search,p_offset,p_ref=null)=>call('orb_feed',{p_game,p_sort,p_search,p_offset,p_ref})
 const creator=(p_ref,p_game)=>call('orb_creator',{p_ref,p_game})
 const directory=(p_search,p_only_following,p_offset)=>call('orb_directory',{p_search,p_only_following,p_offset})
 const follow=(p_ref,p_want)=>call('orb_follow',{p_ref,p_want})
 const editCreator=(p_handle,p_battle,p_race,p_listed)=>call('orb_edit_creator',{p_handle,p_battle,p_race,p_listed})
 const publish=(p_game,p_config)=>call('orb_publish',{p_game,p_config})
 const react=(p_id,p_action)=>call('orb_react',{p_id,p_action})
 return {mount,save,signIn,poll,observe,user,dashboardAccess,discover,publish,react,creator,directory,follow,editCreator}
}
