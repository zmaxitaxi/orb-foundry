import {createClient} from '/cloud/supabase.mjs'
const $=s=>document.querySelector(s)
const meta=n=>$('meta[name=orb-'+n+']').content
const db=createClient(meta('project'),meta('publishable-key'),{auth:{flowType:'pkce',detectSessionInUrl:false}})
const root=$('#report'),game=$('#game'),days=$('#days')
let page=0,revision=0,token,expiry,googleClient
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
function cards(items){
 const grid=el('section','',root,'cards')
 for(const [name,value,detail] of items){
  const card=el('article','',grid)
  el('small',name,card)
  el('strong',value,card)
  el('span',detail,card)
 }
}
function table(title,headers,rows){
 const block=el('article','',root,'table')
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
function disconnect(){
 token=null
 clearTimeout(expiry)
 if(page===3)load()
}
function connect(){
 el('h2','YouTube channel reports')
 el('p','Choose the channel you manage. Read-only access covers channel details and performance. Reports stay in this tab and expire when you close it or the grant ends.')
 const b=action('Connect YouTube',()=>googleClient.requestAccessToken({prompt:'select_account'}))
 b.disabled=!googleClient
 if(!googleClient){
  const script=el('script','')
  script.referrerPolicy='strict-origin-when-cross-origin'
  script.onload=()=>{
   const denied=()=>{if(page===3)el('p','Connection cancelled or blocked. Allow pop-ups and select a channel with both read permissions.')}
   googleClient=google.accounts.oauth2.initTokenClient({
    client_id:'1097870337625-87dbf57mghmmt1m516vbb8u9ln16duej.apps.googleusercontent.com',
    scope:'https://www.googleapis.com/auth/yt-analytics.readonly https://www.googleapis.com/auth/youtube.readonly',
    include_granted_scopes:false,error_callback:denied,
    callback:response=>{
     if(!response.access_token)return denied()
     token=response.access_token
     expiry=setTimeout(disconnect,response.expires_in*1000)
     if(page===3)load()
    }
   })
   b.disabled=false
  }
  script.onerror=()=>el('p','Google could not load. Check your browser settings and refresh.')
  script.src='https://accounts.google.com/gsi/client'
 }
}
async function youtube(id){
 if(!token)return connect()
 action('Disconnect',disconnect)
 el('p','Reading the latest available channel data…')
 const request=async(path,args)=>{
  const url=(path==='reports'?'https://youtubeanalytics.googleapis.com/v2/':'https://www.googleapis.com/youtube/v3/')+path
  const res=await fetch(url+'?'+new URLSearchParams(args),{headers:{Authorization:'Bearer '+token},cache:'no-store'})
  if(!res.ok)throw Error('YouTube returned '+res.status+'. Check channel permissions or disconnect and reconnect.')
  return res.json()
 }
 const query={ids:'channel==MINE',startDate:day(+days.value),endDate:day(1),metrics:'views,estimatedMinutesWatched,averageViewDuration,likes,subscribersGained'}
 const [channel,daily,top]=await Promise.all([request('channels',{part:'snippet',mine:true}),request('reports',{...query,dimensions:'day',sort:'day'}),request('reports',{...query,dimensions:'video',sort:'-views',maxResults:10})])
 if(id!==revision)return
 const ids=top.rows?.map(row=>row[0])||[]
 const videos=ids.length?(await request('videos',{part:'snippet',id:ids.join(',')})).items:[]
 if(id!==revision)return
 root.replaceChildren()
 action('Disconnect',disconnect)
 el('h2',channel.items?.[0]?.snippet.title||'YouTube channel')
 const rows=daily.rows||[],sum=i=>rows.reduce((n,row)=>n+row[i],0)
 el('p','Channel-wide · '+query.startDate+' to '+query.endDate+' · Pacific dates. YouTube may delay recent figures.')
 if(rows.length){
  cards([['Views',num(sum(1)),'Through '+rows.at(-1)[0]],['Watch hours',num(sum(2)/60),'Estimated'],['Likes',num(sum(4)),'On channel videos'],['Subscribers',num(sum(5)),'Gained in period']])
  graph(rows,{Views:1,'Watch minutes':2,'Average seconds':3,Likes:4,'Subscribers gained':5})
 }else el('p','No daily reports available for this period.')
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
 }catch(e){if(id===revision){root.textContent=e.message;if(page===3&&token)action('Disconnect',disconnect);action('Retry',load)}}
}
$('#tabs').querySelectorAll('button').forEach((b,i,all)=>b.onclick=()=>{
 page=i
 all.forEach(t=>t.setAttribute('aria-pressed',t===b))
 load()
})
game.onchange=days.onchange=$('#reload').onclick=load
db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')location.reload()})
addEventListener('pagehide',()=>{token=null;root.replaceChildren()})
addEventListener('pageshow',e=>{if(e.persisted)load()})
load()
