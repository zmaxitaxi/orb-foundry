import {createClient} from '/cloud/supabase.mjs'
const $=s=>document.querySelector(s)
const meta=n=>$('meta[name=orb-'+n+']').content
const db=createClient(meta('project'),meta('publishable-key'),{auth:{flowType:'pkce',detectSessionInUrl:false}})
const root=$('#report'),game=$('#game'),days=$('#days')
const params=new URLSearchParams(location.search)
let callback=params.has('state')?{code:params.get('code'),state:params.get('state')}:null
if(callback)history.replaceState(null,'','/admin#youtube')
let page=location.hash==='#youtube'?3:0,revision=0
const num=n=>n==null?'—':Number(n).toLocaleString('en-US',{maximumFractionDigits:1})
const pct=(a,b)=>b?num(100*a/b)+'%':'—'
function el(tag,value,host=root,cls=''){
 const node=document.createElement(tag)
 node.className=cls
 node.textContent=value
 host.append(node)
 return node
}
function action(label,fn){
 const b=el('button',label,root,'accent')
 b.onclick=fn
 return b
}
function cards(items,host=root){
 const grid=el('section','',host,'cards')
 for(const [name,value,detail] of items){
  const card=el('article','',grid)
  el('small',name,card)
  el('strong',value,card)
  el('span',detail,card)
 }
}
function table(title,headers,rows,host=root){
 const block=el('article','',host,'table')
 el('h2',title,block)
 if(!rows?.length)return el('p','No entries in this period.',block)
 const table=el('table','',el('div','',block,'scroll'))
 const tr=el('tr','',table)
 headers.forEach(h=>el('th',h,tr))
 for(const row of rows){
  const line=el('tr','',table)
  for(const value of row){
   const cell=el('td',typeof value==='number'?num(value):value??'—',line)
   if(value instanceof Node)cell.replaceChildren(value)
  }
 }
}
const day=(n=0)=>new Date(Date.now()-86400000*n).toISOString().slice(0,10)
function graph(rows,series){
 const block=el('article','',root,'trend')
 const head=el('nav','',block),label=el('strong','',head)
 const chooser=el('select','',head)
 chooser.setAttribute('aria-label','Trend metric')
 for(const name of Object.keys(series))chooser.add(new Option(name,name))
 const chart=el('div','',block,'chart')
 const axis=el('nav','',block)
 el('span',rows[0][0],axis);el('span',rows.at(-1)[0],axis)
 chooser.onchange=()=>{
  chart.replaceChildren()
  const values=rows.map(row=>row[series[chooser.value]])
  const max=Math.max(1,...values)
  rows.forEach(([date],i)=>{
   const bar=el('button','',chart)
   bar.style.setProperty('--bar',100*values[i]/max+'%')
   const caption=date+' · '+num(values[i])+' '+chooser.value.toLowerCase()
   bar.setAttribute('aria-label',caption)
   bar.onfocus=bar.onpointerenter=bar.onclick=()=>{label.textContent=caption}
   if(i===rows.length-1)bar.onclick()
  })
 }
 chooser.onchange()
}
function studio(d){
 const e=d.events||{},r=d.retention
 if(page===2){
  el('p','Up to 100 recent submissions. Times in UTC.')
  if(!d.feedback?.length)el('article','No feedback yet. Players can send a note from Settings.')
  for(const row of d.feedback||[]){
   const item=el('article','')
   el('small',row.game+' / '+row.category+' · '+row.submitted.slice(0,16).replace('T',' '),item)
   el('p',row.message,item)
  }
  return
 }
 if(page===1){
  table('Top matchups',['Matchup','Game','Starts','Results','Replays','Remixes'],d.pairs?.map(x=>[x.a+' vs '+x.b,x.game,x.starts,x.finishes,x.replays,x.remixes]))
  table('Starting lineup',['Orb','Appearances'],d.orbs?.map(x=>[x.name,x.starts]))
  return
 }
 cards([['Sessions',num(d.sessions),num(d.devices?.mobile||0)+' on mobile'],['Played',pct(d.played,d.sessions),num(d.played)+' sessions started a run'],['Reached result',pct(d.active,d.sessions),num(e.skip||0)+' skip actions'],['Repeat play',pct(d.repeat,d.sessions),num(d.repeat)+' sessions with 2+ results']])
 const daily=new Map(d.daily?.map(x=>[x.day,[x.visits,x.battle,x.race]]))
 graph(Array.from({length:+days.value},(_,i)=>{const date=day(days.value-i-1);return [date,...(daily.get(date)||[0,0,0])]}),{Sessions:1,...game.value!=='race'&&{'Battle results':2},...game.value!=='battle'&&{'Race results':3}})
 el('p','UTC · Sessions expire after 30 minutes of inactivity. Results include skips. Feed time counts active playback.')
 table('Playback',['Game / entry','Starts','Results','Saves','Shares','Avg feed seconds'],d.games?.map(x=>[x.game+' / '+x.surface,x.starts,x.finishes,x.saves,x.shares,x.seconds]))
 table('Acquisition',['Source','Campaign','Sessions','Reached result'],d.sources?.map(x=>[x.source,x.campaign,x.sessions,pct(x.active,x.sessions)]))
 cards([['Day 1 return',pct(r[0],r[1]),r[0]+' of '+r[1]+' eligible browsers'],['Day 7 return',pct(r[2],r[3]),r[2]+' of '+r[3]+' eligible browsers'],['Accounts · sitewide',num(d.accounts),num(d.newAccounts)+' new'],['Community posts',num(d.posts),num(d.saves)+' cloud saves']])
 el('p','Returns use opt-in browsers first seen in the period. Today’s cohort data is provisional. Studio picks are excluded from community posts.')
 table('Recorded actions',['Event','Count'],Object.entries(e).sort((a,b)=>b[1]-a[1]).map(([k,n])=>[k==='export'?'export requests':k,n]))
}
async function reportApi(action,extra={}){
 const {data}=await db.auth.getSession()
 if(!data.session)throw Error('Sign in again to view reports.')
 const response=await fetch('/api/youtube',{method:'POST',cache:'no-store',headers:{
  Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'
 },body:JSON.stringify({action,days:+days.value,...extra})})
 return response.json()
}
function connect(message){
 el('h2','YouTube channel reports')
 el('p',message||'Choose OrbBattlegroundsSimulator and allow both read permissions. Your connection stays available across sessions until you disconnect or Google expires the grant.')
 const button=action('Connect YouTube',async()=>{
  button.disabled=true
  try{
   const {url}=await reportApi('start')
   if(!url?.startsWith('https://accounts.google.com/o/oauth2/v2/auth?'))throw Error()
   location.assign(url)
  }catch{button.disabled=false;el('p','Could not start Google sign-in. Please retry.')}
 })
}
async function disconnect(){
 if(!confirm('Remove the saved YouTube connection from Orb Studio? This only disconnects reports.'))return
 const id=++revision
 root.textContent='Disconnecting…'
 try{
  const result=await reportApi('forget')
  if(result.connected!==false)throw Error()
  if(id===revision)load()
 }catch{if(id===revision){root.textContent='Could not confirm disconnection.';action('Retry',disconnect)}}
}
function trackedButton(label,href){
 const b=document.createElement('button')
 b.textContent=label
 b.onclick=async()=>{
  const url=new URL(href,location.origin).href
  try{await navigator.clipboard.writeText(url);b.textContent='Copied ✓';setTimeout(()=>b.textContent=label,1800)}
  catch{prompt('Copy matchup link',url)}
 }
 return b
}
async function traffic(result,id,filter='all'){
 const {data,error}=await db.rpc('orb_youtube_visits',{p_days:+days.value,p_game:filter})
 if(id!==revision)return
 const panel=el('section','',root)
 panel.id='traffic'
 const top=[...root.querySelectorAll('.table')].find(t=>t.querySelector('h2')?.textContent==='Top videos')
 if(top)top.before(panel)
 el('h2','YouTube → Orb Studio',panel)
 const filters=el('nav','',panel)
 const pick=el('select','',filters)
 pick.setAttribute('aria-label','Website visits by game')
 for(const [name,value] of [['Both games','all'],['Orb Battle','battle'],['Orb Racer','race']])pick.add(new Option(name,value))
 pick.value=filter
 pick.onchange=()=>{
  const choice=pick.value
  panel.remove()
  traffic(result,id,choice)
 }
 if(error||!data?.campaigns){el('p','Website referrals unavailable.',panel);return}
 const t=data.total||{}
 cards([['Website visits',num(t.visits||0),'YouTube sessions'],['Started playing',num(t.plays||0),pct(t.plays,t.visits)+' of visits'],['Reached result',num(t.results||0),'Includes skips'],['Saved',num(t.saves||0),'Sessions with a save']],panel)
 el('p','UTC · Visits are sessions from tagged links or YouTube referrers. The same visit can appear under the profile and a video. Privacy settings may limit counts.',panel)
 const matches=(result.matches||[]).filter(m=>filter==='all'||m.game===filter)
 const list=new Map(matches.map(m=>[m.id,m]))
 const recorded=new Map(data.campaigns.map(x=>[x.campaign,x]))
 const rows=[]
 for(const key of new Set(['profile',...list.keys(),...recorded.keys()])){
  const x=recorded.get(key)||{},match=list.get(key)
  const a=document.createElement('a')
  a.textContent=match?.title||'Channel profile'
  a.href=match?'https://www.youtube.com/watch?v='+key:'/play'
  a.target='_blank';a.rel='noopener'
  const url=match?'/play?src=youtube&v='+key:'/play?src=youtube&campaign=profile'
  const known=!!match||key==='profile'
  rows.push([known?a:key||'Untagged',match?.game==='race'?'Racer':match?'Battle':'—',x.visits||0,x.plays||0,x.results||0,x.saves||0,known?trackedButton('Copy link',url):'—'])
 }
 table('Playable videos',['Source','Game','Visits','Plays','Results','Saves','Tracked URL'],rows,panel)
 el('p',result.matches?'Verified against recent public uploads. Refresh to check for new releases.':'Video sync unavailable. Existing links remain cached.',panel)
}
async function youtube(id){
 el('p','Reading the latest available channel data…')
 const pending=callback
 callback=null
 const result=await reportApi(pending?'complete':'read',pending||{})
 if(id!==revision)return
 root.replaceChildren()
 const messages={
  expired:'The connection expired. Sign in to YouTube again.',
  channel:'That account does not match OrbBattlegroundsSimulator. Choose the channel owner.',
  consent:'Allow both read-only permissions to keep reports connected.'
 }
 if(result.connected===false||messages[result.error])return connect(messages[result.error])
 if(result.error){
  el('p','Reports are temporarily unavailable. Retry without reconnecting.')
  action('Retry',load)
  action('Disconnect',disconnect)
  return
 }
 const {channel,daily,top,videos,query}=result
 action('Disconnect',disconnect)
 el('h2',channel.items?.[0]?.snippet.title||'YouTube channel')
 const rows=daily.rows||[],sum=i=>rows.reduce((n,row)=>n+row[i],0)
 el('p','Channel-wide · '+query.startDate+' to '+query.endDate+' · Pacific dates. YouTube may delay recent figures.')
 if(rows.length){
  cards([['Views',num(sum(1)),'Through '+rows.at(-1)[0]],['Watch hours',num(sum(2)/60),'Estimated'],['Likes',num(sum(4)),'On channel videos'],['Subscribers',num(sum(5)),'Gained in period']])
  graph(rows,{Views:1,'Watch minutes':2,'Average seconds':3,Likes:4,'Subscribers gained':5})
 }else el('p','No daily reports available for this period.')
 await traffic(result,id)
 if(id!==revision)return
 table('Top videos',['Title','Views','Minutes','Avg seconds','Likes','Subs gained'],top.rows?.map(([key,...row])=>{
  const a=document.createElement('a')
  a.href='https://www.youtube.com/watch?v='+encodeURIComponent(key)
  a.textContent=videos.find(v=>v.id===key)?.snippet.title||key
  return [a,...row]
 }))
}
async function load(){
 const id=++revision
 root.textContent='Loading…'
 game.hidden=page===3
 document.body.classList.toggle('racing',game.value==='race'&&page!==3)
 try{
  if(!(await db.auth.getSession()).data.session){
   root.textContent=''
   el('p','Sign in with the Orb Studio owner account to view reports.')
   action('Sign in with Google',async()=>{
    sessionStorage.setItem('orb.return','/admin')
    const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/?saved=1'}})
    if(error)el('p','Sign-in unavailable. Please retry.')
   })
   return
  }
  const {data,error}=await db.rpc('orb_insights',{p_game:page===3?'all':game.value,p_days:+days.value})
  if(id!==revision)return
  if(error)throw Error(error.code==='42501'?'Owner access required. Switch accounts in Saved.':'Reports are unavailable. Please retry.')
  $('#controls').hidden=$('#tabs').hidden=false
  root.replaceChildren()
  if(page===3)await youtube(id)
  else studio(data)
 }catch(e){if(id===revision){root.textContent=e.message;action('Retry',load)}}
}
const tabs=$('#tabs').querySelectorAll('button')
tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===page))
tabs.forEach((b,i,all)=>b.onclick=()=>{
 page=i
 history.replaceState(null,'',page===3?'/admin#youtube':'/admin')
 all.forEach(t=>t.setAttribute('aria-pressed',t===b))
 load()
})
game.onchange=days.onchange=$('#reload').onclick=load
db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')location.reload()})
addEventListener('pagehide',()=>{root.replaceChildren()})
addEventListener('pageshow',e=>{if(e.persisted)load()})
load()
