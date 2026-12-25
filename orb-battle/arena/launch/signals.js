;(() => {
 const $=s=>document.querySelector(s)
 const meta=n=>$('meta[name="orb-'+n+'"]').content
 const q=new URLSearchParams(location.search), feed=location.pathname.startsWith('/watch')
 const racer=location.pathname.startsWith('/racer-lab')
 const game=()=>racer||document.body?.classList.contains('racing')||(!document.body||feed||hub||ranking)&&(q.get('mode')==='race'||q.get('site')==='racer')?'race':'battle'
 const hub=location.pathname.startsWith('/play')||location.pathname.startsWith('/picks')
 const ranking=location.pathname.startsWith('/rank')
 const landing=ranking?'rankings':hub?'library':feed?'feed':window.orbDailyActive?'daily':q.has('play')?'matchup':q.has('discover')||q.has('creator')?'community':'studio'
 const locked=navigator.globalPrivacyControl||navigator.doNotTrack==='1'
 const store=(s,k,v)=>{try{return v===undefined?s.getItem(k):v===null?s.removeItem(k):s.setItem(k,v)}catch{}}
 const pref=()=>locked?'off':store(localStorage,'orb.metrics')||'session'
 const rpc=(method,data)=>fetch(meta('project')+'/rest/v1/rpc/'+method,{method:'POST',keepalive:true,
  headers:{apikey:meta('publishable-key'),'content-type':'application/json'},body:JSON.stringify(data)})
 // A test URL marks this tab only. A private dashboard setting covers the whole browser.
 if(q.get('internal')==='1'){
  store(sessionStorage,'orb.testing','1')
  const url=new URL(location.href)
  url.searchParams.delete('internal')
  history.replaceState(history.state,'',url)
 }
 const internal=()=>navigator.webdriver||store(sessionStorage,'orb.testing')==='1'||store(localStorage,'orb.internal')==='1'
 window.orbInternal=internal
 let pending=[],timer,sid,source,campaign
 async function send(batch){
  // Do not attach identity to event data. Only use an existing session for
  // server-side owner exclusion. Never retry a failed signed request as guest.
  const project=meta('project')
  const key='sb-'+new URL(project).hostname.split('.')[0]+'-auth-token'
  if(!localStorage.getItem(key))return rpc('orb_log',{batch})
  const {studioClient}=await import('/cloud/studio.mjs?v=145')
  const db=studioClient(project,meta('publishable-key'))
  const {data,error}=await db.auth.getSession()
  if(error||!data.session||internal()||pref()==='off')return
  if(pref()!=='return')for(const event of batch)delete event.visitor
  await db.rpc('orb_log',{batch})
 }
 function flush(){
  clearTimeout(timer);timer=null
  if(pref()!=='return')for(const event of pending)delete event.visitor
  if(pending.length&&pref()!=='off'&&!internal())send(pending.splice(0)).catch(()=>{})
  pending=[]
 }
 function session(){
  const last=+store(sessionStorage,'orb.last')
  if(!sid&&last>Date.now()-1800000)sid=store(sessionStorage,'orb.sid')
  if(!sid||last<Date.now()-1800000){
   flush()
   source=null;campaign=null
   sid=crypto.randomUUID()
   store(sessionStorage,'orb.sid',sid)
   store(sessionStorage,'orb.source',null)
   store(sessionStorage,'orb.campaign',null)
  }
  store(sessionStorage,'orb.last',Date.now())
  if(!source){
   const ref=document.referrer&&new URL(document.referrer).hostname
   const via=q.get('src')||q.get('utm_source')||(/(^|\.)(youtube\.com|youtu\.be)$/.test(ref)?'youtube':null)
   source=via||store(sessionStorage,'orb.source')||(q.has('play')?'shared':ref&&ref!==location.hostname?'other':'direct')
   if(!/^(direct|youtube|shared|instagram|reddit|tiktok|discord)$/.test(source))source='other'
   campaign=q.get('campaign')||q.get('utm_campaign')||(!via&&store(sessionStorage,'orb.campaign'))||null
   if(!campaign||!/^[a-z0-9_-]{1,48}$/i.test(campaign))campaign=null
   store(sessionStorage,'orb.source',source)
   store(sessionStorage,'orb.campaign',campaign)
  }
 }
 function log(activity,c=Object.fromEntries(new URLSearchParams(location.search)),seconds){
  try{
   if(pref()==='off'||internal())return
   session()
   let visitor
   if(pref()==='return'){visitor=store(localStorage,'orb.visitor')||crypto.randomUUID();store(localStorage,'orb.visitor',visitor)}
   const name=v=>v&&/^[a-z0-9 ]{1,32}$/i.test(v)?v:null
   const format=racer?({duel:'race',cup:'cup',king:'king'}[$('#modes [aria-pressed=true]')?.dataset?.mode]||'race'):
    feed?'feed':game()==='race'?'music':c.mode==='relay'?'relay':c.mode==='long'?'long':'duel'
   pending.push({screened:true,format,activity,sid,visitor,source,campaign,
    surface:landing==='daily'&&activity!=='open'&&!window.orbDailyActive?'studio':
     document.body?.classList.contains('discover')?'community':landing,game:game(),device:innerWidth<760?'mobile':'desktop',
    a:name(c.a||c.racer0),b:name(c.b||c.racer1),seconds})
   if(pending.length>=15)flush()
   else timer??=setTimeout(()=>{timer=null;flush()},3000)
  }catch{}
 }
 window.orbLog=log
 addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 addEventListener('error',()=>log('error'))
 if(!q.has('code')&&!(hub&&q.has('v')))log('open')
 // Feedback is sent only by explicit submission, even when analytics are off.
 function bindFeedback(form){
  const send=form.querySelector('button'),status=form.querySelector('[role=status]')
  const field=form.querySelector('textarea')
  field.oninput=()=>{status.textContent=''}
  form.onsubmit=async e=>{
   e.preventDefault()
   if(send.disabled)return
   const message=field.value.trim()
   if(message.length<3){status.textContent='Please enter at least three characters.';field.focus();return}
   const category=form.querySelector('select')
   const product=game()
   send.disabled=field.disabled=category.disabled=true
   status.textContent='Sending…'
   try{
    const res=await rpc('orb_send_feedback',{p_game:product,p_session:sid||crypto.randomUUID(),p_category:category.value,p_message:message})
    if(!res.ok)throw Error()
    form.reset()
    status.textContent='Thanks for the feedback.'
    log('feedback')
   }catch{status.textContent='Could not send. Your draft is still here. Please try again later.'}
   finally{send.disabled=field.disabled=category.disabled=false}
  }
 }
 function feedback(){
  const dialog=document.createElement('dialog')
  dialog.id='giveFeedback'
  dialog.setAttribute('aria-labelledby','feedbackTitle')
  dialog.innerHTML=`<button type="button" aria-label="Close feedback" class="dismiss">×</button>
   <small></small><h2 id="feedbackTitle">Give feedback</h2>
   <form><label>Topic<select aria-label="Feedback category"><option>Suggestion</option><option>Bug</option><option>Orb idea</option><option>Other</option></select></label>
   <label>Message<textarea aria-label="Feedback" required minlength="3" maxlength="500" placeholder="What worked well? What would you change?"></textarea></label>
   <p>Only the team can see your message. Leave out personal details.</p>
   <button type="submit">Send feedback</button><div role="status"></div></form>`
  document.body.append(dialog)
  const form=dialog.querySelector('form')
  bindFeedback(form)
  dialog.querySelector('.dismiss').onclick=()=>dialog.close()
  dialog.onkeydown=e=>e.stopPropagation()
  const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2Z M8 9h8m-8 4h5"/></svg>'
  const button=(label,cls)=>{
   const b=document.createElement('button')
   b.type='button'
   b.className=cls
   b.dataset.feedback=''
   b.title=label
   b.setAttribute('aria-label',label)
   b.innerHTML=icon+'<span>'+label+'</span>'
   return b
  }
  const opener=button('Give feedback','feedbackTool')
  opener.id='openFeedback'
  $('#studioTools').prepend(opener)
  for(const id of ['keepBattle','keepRace','result']){
   const anchor=$('#'+id)
   if(!anchor)continue
   const prompt=button(id==='keepBattle'?'Battle feedback':'Race feedback','resultFeedback')
   const update=()=>{prompt.hidden=id==='result'?!anchor.textContent:anchor.hidden}
   new MutationObserver(update).observe(anchor,{childList:true,attributeFilter:['hidden']})
   update()
   anchor.after(prompt)
  }
  let prior
  for(const b of document.querySelectorAll('[data-feedback]')){
   b.setAttribute('aria-haspopup','dialog')
   b.onclick=()=>{
    const product=game()
    if(prior!==product&&!form.querySelector('button').disabled)form.reset()
    prior=product
    dialog.querySelector('small').textContent=product==='race'?'Orb Racer':'Orb Battle Ground'
    dialog.querySelector('h2').textContent=b.classList.contains('resultFeedback')?(product==='race'?'How was the race?':'How was the battle?'):'Give feedback'
    if(!form.querySelector('button').disabled)form.querySelector('[role=status]').textContent=''
    dialog.showModal()
    form.querySelector('textarea').focus()
   }
  }
 }
 if(racer){
  addEventListener('DOMContentLoaded',feedback)
  document.addEventListener('click',e=>{
   if(e.target.closest('#copy')){
    const button=e.target.closest('#copy')
    const copy=new MutationObserver(()=>{
     if(button.textContent==='Copied'){log('share');copy.disconnect()}
    })
    copy.observe(button,{childList:true})
    setTimeout(()=>copy.disconnect(),2500)
   }
   if(e.target.closest('#saveRace'))queueMicrotask(()=>{if($('#saveRace')?.disabled)log('save')})
  },true)
  return
 }
 if(feed||hub||ranking){
  document.addEventListener('click',event=>{
   const a=event.target.closest('a')
   if(a?.hostname==='www.youtube.com')log('youtube_out')
  },true)
  return
 }
 const clean=new URL(location.href)
 for(const k of ['src','campaign','utm_source','utm_medium','utm_campaign'])clean.searchParams.delete(k)
 if(clean.href!==location.href)history.replaceState(history.state,'',clean)
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(['watch','watchRace'].includes(b.id)){
   e.stopImmediatePropagation()
   location.assign('/watch'+(b.id==='watchRace'?'?mode=race':''))
  }
  if(b.matches('.choose'))log('select')
  if(b.matches('#skip,#resultR'))log('skip')
  if(b.matches('#download,#saveR'))log('export')
  if(b.matches('#keepBattle,#keepRace'))setTimeout(()=>{if(b.disabled)log('save')},0)
 },true)
 function ready(){
  if(!$('#studioAccount')||!$('#drive'))return
  boot.disconnect()
  if(q.has('code')){
   const resume=store(sessionStorage,'orb.return')
   store(sessionStorage,'orb.return',null)
   const resumePage=()=>{
    if(!$('#studioAccount.member'))return
    signed.disconnect()
    if(['/watch','/watch?mode=race'].includes(resume)||/^\/admin(?:\?[a-z0-9=&]+)?(?:#(?:studio|players|growth|feedback|matchups|youtube))?$/.test(resume))location.replace(resume)
    else log('signin')
   }
   const signed=new MutationObserver(resumePage)
   signed.observe($('#studioAccount'),{attributes:true})
   resumePage()
  }
  for(const [play,save,live,preview] of [['#go','#keepBattle','running','body.ready'],['#drive','#keepRace','live','#circuit.gridStart']]){
   let started=false,done=false,last=''
   const check=()=>{
    const run=$(play).classList.contains(live),end=!$(save).hidden
    if($(preview)&&!run)started=false
    if(run&&(!started||done||last!==location.search)){
     if(done&&last===location.search)log('replay')
     started=true;last=location.search;log('start')
    }
    if(end&&!done&&started){log('finish');started=false}
    done=end
   }
   const monitor=new MutationObserver(check)
   for(const el of [$(play),$(save),$('body'),$('#circuit')].filter(Boolean))monitor.observe(el,{attributeFilter:['class','hidden']})
   check()
  }
  new MutationObserver(()=>{
   const msg=$('#saveNotice').textContent
   if(msg==='Published to Community')log('publish')
   if(msg==='Matchup link copied')log('share')
  }).observe($('#saveNotice'),{childList:true})
  new MutationObserver(entries=>{
   if(entries.some(e=>e.target.id==='pollStatus'&&e.target.textContent.startsWith('Vote saved')))log('vote')
  }).observe($('#community'),{childList:true,subtree:true})
  for(const section of document.querySelectorAll('#battlePrefs,#racePrefs')){
   const group=document.createElement('details')
   group.innerHTML='<summary style="cursor:pointer;padding:14px 0">Feedback &amp; privacy</summary><label class="prefRow">Studio insights<select><option value="off">Off</option><option value="session">Session only</option><option value="return">Include return visits</option></select></label><form style="display:grid;gap:10px;padding:12px 0"><select aria-label="Feedback category"><option>Suggestion</option><option>Bug</option><option>Orb idea</option><option>Other</option></select><textarea aria-label="Feedback" placeholder="What could we improve? Leave out personal details." minlength="3" maxlength="500" required style="padding:12px;border-radius:10px;font:inherit"></textarea><button>Send feedback</button><small role="status"></small><a style="color:inherit" href="/privacy">Privacy policy</a></form>'
   section.append(group)
   group.addEventListener('keydown',e=>e.stopPropagation())
   const choice=group.querySelector('select'),form=group.querySelector('form')
   choice.className='studioConsent'
   choice.disabled=!!locked
   choice.value=pref()
   choice.onchange=()=>{
    store(localStorage,'orb.metrics',choice.value)
    if(choice.value!=='return')store(localStorage,'orb.visitor',null)
    if(choice.value!=='return')for(const event of pending)delete event.visitor
    if(choice.value==='off'){
     pending=[];sid=source=campaign=null
     for(const k of ['orb.sid','orb.last','orb.source','orb.campaign','orb.recommend.battle','orb.recommend.race'])store(sessionStorage,k,null)
    }
    document.querySelectorAll('select.studioConsent').forEach(el=>el.value=choice.value)
   }
   bindFeedback(form)
  }
  feedback()
  // Enable shortcuts only once their game matches the active home on first load.
  const links=Array.from(document.querySelectorAll('[data-race-url]'),a=>[a,a.getAttribute('href')])
  const sync=()=>{
   const race=game()==='race'
   for(const [a,battle] of links)a.href=race?a.dataset.raceUrl:battle
  }
  new MutationObserver(sync).observe(document.body,{attributeFilter:['class']})
  sync()
  $('#destinations')?.removeAttribute('inert')
 }
 const boot=new MutationObserver(ready)
 boot.observe(document.documentElement,{subtree:true,childList:true})
 ready()
})()
