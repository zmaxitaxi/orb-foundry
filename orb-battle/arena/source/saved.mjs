import {displayName} from './display-names.mjs'
// Store replay recipes, not video blobs. Each studio uses its own local shelf.
export function savedRuns(){
 const $=s=>document.querySelector(s)
 // Capture the OAuth callback before the studio normalizes its URL.
 // This publishable key is for the website only. Other deployments opt in via meta tags.
 const local=location.origin==='http://127.0.0.1:8749' && ['/', '/index.html', '/watch.html'].includes(location.pathname)
 const defaults=local?{
  project:'https://mejuirkrhehkmpjyzeps.supabase.co',
  'publishable-key':'sb_publishable_Rc4pqu5rjeYujpuo_Ogt1A_l7Lhk_Sn',
  build:'arena-e901858'
 }:{}
 const meta=name=>document.querySelector('meta[name="orb-'+name+'"]')?.content??defaults[name]
 const project=meta('project'),publicKey=meta('publishable-key'),build=meta('build')
 const configured=window.isSecureContext&&/^https?:$/.test(location.protocol)
  &&/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(project)
  &&publicKey?.startsWith('sb_publishable_')&&/^[a-zA-Z0-9._-]{1,80}$/.test(build||'')
 const callback=configured&&new URL(location.href).searchParams.get('code')
 let cloud
 function connect(){
  const moduleURL=new URL('cloud/studio.mjs',location.href)
  cloud??=import(moduleURL.href+'?v=144').then(m=>m.studioCloud({project,publicKey,build,callback}))
  return cloud
 }
 const key=racing=>'orb-studio.v1.'+(racing?'races':'battles')
 const read=racing=>{
  const list=JSON.parse(localStorage.getItem(key(racing))||'[]')
  if(!Array.isArray(list))throw new Error('Invalid saved list')
  return list.filter(row=>row&&typeof row.query==='string')
 }
 const write=(racing,list)=>localStorage.setItem(key(racing),JSON.stringify(list))
 const note=$('#saveNotice')
 function notify(text){
  note.textContent=text
  clearTimeout(notify.timer)
  notify.timer=setTimeout(()=>note.replaceChildren(),5000)
 }
 function bind(button,racing,record){
  button.hidden=!record
  if(!record)return
  const label=racing?'Save race':'Save battle'
  const mark=saved=>{
   button.textContent=saved?'✓ Saved':label
   button.disabled=saved
  }
  try{mark(read(racing).some(item=>item.query===record.query))}
  catch{mark(false)}
  button.onclick=()=>{
   try{
    const list=read(racing).filter(item=>item.query!==record.query)
    write(racing,[{...record,date:Date.now()},...list])
    mark(true)
    notify('Saved in this browser')
    if(configured){
     connect().then(client=>client.save(racing,record)).then(saved=>{
      if(saved&&button.isConnected&&!document.body.matches('.library'))notify('Saved to this browser and cloud')
     }).catch(()=>notify('Saved here. Open Saved to retry cloud backup.'))
    }
   }catch{notify('Could not save. Check browser storage or download the MP4.')}
  }
 }
 function show(racing,portrait){
  render(racing,portrait)
  if(!configured)return
  const current=$('#cloudShelf')
  const panel=document.createElement('section')
  panel.id='cloudShelf'
  panel.setAttribute('aria-label','Replay backup')
  if(current)current.replaceWith(panel)
  else $('#savedList').before(panel)
  const active=()=>panel.isConnected&&document.body.matches('.library:not(.discover)')
  const local=()=>read(racing)
  const display=(items,remove)=>{
   if(active())render(racing,portrait,items,remove)
  }
  connect().then(client=>{
   if(active())client.mount({panel,active,racing,local,display,notify})
  }).catch(()=>{
   cloud=null
   if(active())panel.textContent='Cloud backup unavailable. Browser saves still work.'
  })
 }
 function render(racing,portrait,remote,remove){
  const list=$('#savedList')
  const title=racing?'races':'battles'
  $('#shelfTitle').textContent='Saved '+title
  $('#shelf>p').textContent=remote?'Private cloud copies. Open a result to download its MP4.':'Replays are stored in this browser. Open a result to download its MP4.'
  list.replaceChildren()
  let items
  try{items=remote||read(racing)}catch{list.textContent='Saved runs are unavailable. Check browser storage.';return}
  if(!items.length){
   list.className='empty'
   list.textContent=remote?'No cloud copies for this version. Back up your browser saves to see them here.':'No saved '+title+' yet. Finish a '+(racing?'race':'battle')+' and choose Save '+(racing?'race':'battle')+'.'
   if(configured&&!remote){
    const create=document.createElement('button')
    create.className='startFromSaved'
    create.textContent=racing?'Create race':'Create battle'
    create.onclick=()=>$(racing?'#makeRace':'#create').click()
    list.append(create)
   }
   return
  }
  list.className=''
  for(const item of items){
   const q=new URLSearchParams(item.query)
   const names=racing?[q.get('racer0'),q.get('racer1')]:[q.get('a'),q.get('b')]
   const row=document.createElement('article')
   row.innerHTML='<div class="pairIcons"></div><div class="savedDetails"><small></small><h2></h2><p></p></div><div class="savedActions"><button class="cta">Replay</button><button>Result</button><button class="copyLink">Copy link</button><button class="forget">Remove</button></div>'
   for(const name of names){
    const img=new Image()
    img.alt=''
    try{img.src=portrait(name)}catch{continue}
    row.firstChild.append(img)
   }
   row.querySelector('h2').textContent=(racing?names:names.map(displayName)).join(' vs ')
   row.querySelector('small').textContent=item.type+' · '+new Date(item.date).toLocaleDateString()
   row.querySelector('p').textContent=item.result+' · Seed '+q.get(racing?'raceSeed':'seed')
   const [play,result,copy,forget]=row.querySelectorAll('button')
   const link=action=>{
    const dest=new URL(location.href)
    dest.hash=''
    dest.search=item.query
    if(action)dest.searchParams.set('savedRun',action)
    else dest.searchParams.set('play','1')
    return dest.href
   }
   play.onclick=()=>location.assign(link('replay'))
   result.onclick=()=>location.assign(link('result'))
   copy.hidden=!/^https?:$/.test(location.protocol)
   copy.setAttribute('aria-label','Copy link to '+(racing?names:names.map(displayName)).join(' vs '))
   copy.onclick=async()=>{
    const url=link()
    try{
     await navigator.clipboard.writeText(url)
     if(copy.isConnected)notify('Replay link copied')
    }catch{
     if(copy.isConnected)window.prompt('Copy this replay link',url)
    }
   }
   if(configured){
    const publish=document.createElement('button')
    publish.className='publishSave'
    publish.textContent='Publish'
    publish.onclick=()=>document.dispatchEvent(new CustomEvent('publishMatch',{detail:Object.fromEntries(q)}))
    forget.before(publish)
   }
   if(remote)forget.setAttribute('aria-label','Remove cloud copy of '+(racing?names:names.map(displayName)).join(' vs '))
   forget.onclick=()=>{
    if(remote)return remove(item)
    try{
     write(racing,read(racing).filter(entry=>entry.query!==item.query))
     show(racing,portrait)
     notify('Removed from Saved')
     const undo=document.createElement('button')
     undo.textContent='Undo'
     undo.onclick=()=>{
      try{
       write(racing,[item,...read(racing).filter(entry=>entry.query!==item.query)])
       note.replaceChildren()
       if(document.body.matches('.library')&&document.body.matches('.racing')===racing)show(racing,portrait)
      }catch{notify('Could not restore. Check browser storage.')}
     }
     note.append(undo)
    }catch{notify('Could not remove. Check browser storage.')}
   }
   list.append(row)
  }
 }
 return {bind,show,connect,configured,notify}
}
