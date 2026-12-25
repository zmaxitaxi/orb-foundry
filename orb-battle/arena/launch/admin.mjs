import {createClient} from '/cloud/supabase.mjs'
const $=s=>document.querySelector(s)
const meta=n=>$('meta[name=orb-'+n+']').content
const db=createClient(meta('project'),meta('publishable-key'),{auth:{flowType:'pkce',detectSessionInUrl:false}})
const root=$('#report'),game=$('#game'),days=$('#days')
const params=new URLSearchParams(location.search)
let callback=params.has('state')?{code:params.get('code'),state:params.get('state')}:null
if(callback)history.replaceState(null,'','/admin#youtube')
const routes=['#studio','#matchups','#feedback','#youtube','#growth','#players','']
let page=Math.max(0,routes.indexOf(location.hash)),revision=0
const filter=new URLSearchParams(location.search)
if(['battle','race'].includes(filter.get('game')))game.value=filter.get('game')
if(['7','30','90'].includes(filter.get('days')))days.value=filter.get('days')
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
  chart.classList.toggle('emptyChart',!values.some(Boolean))
  rows.forEach(([date],i)=>{
   const bar=el('button','',chart)
   bar.classList.toggle('zero',!values[i])
   bar.title=date+' · '+num(values[i])
   bar.style.setProperty('--bar',100*values[i]/max+'%')
   const caption=date+' · '+num(values[i])+' '+chooser.value.toLowerCase()
   bar.setAttribute('aria-label',caption)
   bar.onfocus=bar.onpointerenter=bar.onclick=()=>{label.textContent=caption}
   if(i===rows.length-1)bar.onclick()
  })
 }
 chooser.onchange()
}
function playerReport(d){
 const u=d.usage,r=d.reach
 const heading=el('div','',root,'playerReport')
 el('h2','From first visit to another round',heading)
 el('p','Filtered Studio traffic only · UTC · Today is partial.',heading)
 if(!u.sessions){
  el('p','No filtered sessions in this period.',heading)
  return
 }
 const fraction=(a,b)=>b?num(a)+' / '+num(b)+' · '+pct(a,b):'—'
 cards([['Started playing',pct(u.played,u.sessions),num(u.played)+' sessions'],
 ['Finished without skipping',pct(u.results,u.played),num(u.results)+' play sessions'],
 ['Played again',pct(u.repeat,u.played),'Two or more starts'],
 ['Errors',pct(u.errors,u.sessions),num(u.errors)+' affected sessions']])
 const daily=new Map(d.timeline.map(v=>[v.d,v]))
 const series={Sessions:1,'Play sessions':2}
 if(r.visitors)Object.assign(series,{'Visitors · opt-in':3,'Players · opt-in':4})
 graph(Array.from({length:+days.value},(_,i)=>{
  const date=new Date(Date.parse(d.today)-(days.value-1-i)*86400000).toISOString().slice(0,10)
  const t=daily.get(date)
  return [date,t?.visits||0,t?.plays||0,t?.browsers||0,t?.active||0]
 }),series)
 const split=el('section','',root,'growthSplit')
 const metricList=(title,rows)=>{
  const box=el('article','',split)
  el('h2',title,box)
  for(const [name,value] of rows){
   const row=el('div','',box,'measure')
   el('span',name,row)
   el('b',value,row)
  }
 }
 metricList('Play sessions',[
  ['Skipped to a result',fraction(u.skip,u.played)],
  ...(game.value==='all'?[['Tried both games',fraction(u.cross,u.played)]]:[]),
  ['Daily challenge completed',num(u.daily)],['Feed sessions',num(u.feed)],
  ['Feed to remix',fraction(u.remix,u.feed)],['Mean watch per ended clip',d.seconds==null?'—':num(d.seconds)+'s']])
 metricList('Sessions with an action',[
  ['Saved a replay',fraction(u.saved,u.sessions)],['Shared a link',fraction(u.shared,u.sessions)],
  ['Requested an export',fraction(u.export,u.sessions)],['Published to Community',fraction(u.published,u.sessions)],
  ['Voted',fraction(u.voted,u.sessions)]])
 el('p','Play counts require a start. Feed views alone do not count. Finishes exclude sessions with a skip. Repeat starts can include tournament heats.',root,'historyNote')
 const labels={duel:'Battle duel',long:'Long form',relay:'Team relay',music:'Music race',race:'Race Lab duel',cup:'Suns vs Bombs',king:'King of the Hill'}
 table('Modes',['Format','Starts','Play sessions','Finished without skip'],d.formats?.map(f=>[labels[f.run_type]||'Other',f.starts,f.players,fraction(f.results,f.players)]))
 const b=d.breakdowns||[]
 for(const [kind,title] of [['source','Traffic sources'],['entry','First screen'],['device','Devices']]){
  table(title,[title,'Sessions','Started','Finished','Played again','Errors'],b.filter(x=>x.kind===kind).map(x=>[
   x.label,x.visits,fraction(x.plays,x.visits),fraction(x.results,x.plays),fraction(x.repeat,x.plays),fraction(x.errors,x.visits)]))
 }
 table('Top head-to-head matchups',['Game','Pair','Starts','Sessions','Finished without skip'],d.pairs?.map(x=>[x.game==='race'?'Racer':'Battle',x.a+' vs '+x.b,x.starts,x.visits,fraction(x.results,x.visits)]))
 el('h2','Returning visitors',root)
 if(!r.visitors){
  el('p','No visitors opted into return tracking in this window. Session activity is still counted.',root,'historyNote')
  return
 }
 cards([['Visitors',num(r.visitors),'Distinct opt-in browsers'],['First seen',num(r.new),'Up to 120 days of history'],
  ['Returned',num(r.returning),'Visited on a later date'],['Active players',num(r.today)+' / '+num(r.week)+' / '+num(r.month),'Today / 7 days / 30 days']])
 table('Played again after first play',['Return day','Eligible browsers','Returned','Retention'],d.retention.map(x=>['Day '+x.n,x.eligible,x.retained,pct(x.retained,x.eligible)]))
 el('p','First play must be in the selected period. Only completed return days count. A dash means there is no eligible sample. First-seen and returning groups can overlap.',root,'historyNote')
}

function overview(d){
 const panel=el('article','',root,'audience')
 const hero=el('div','',panel)
 el('small','Registered users',hero)
 el('strong',num(d.users),hero)
 el('p','All time across both games · Owner excluded',hero)
 const summary=el('div','',panel,'signins')
 for(const [value,label] of [[d.newUsers,'New accounts'],[d.signedIn,'Accounts signed in']]){
  const line=el('div','',summary)
  el('strong',num(value),line)
  el('span',label,line)
 }
 el('p','Last '+days.value+' days · Both games',summary)
 const scope=game.selectedOptions[0].textContent
 const header=el('div','',root,'scopeHeading')
 el('h2','Play activity',header)
 el('span',scope+' · '+days.value+' days',header)
 const metrics=[['Sessions',num(d.sessions),'Visits, including guests'],
  ['Play sessions',num(d.playing),'Started a battle or race'],
  ['Play rate',pct(d.playing,d.sessions),'Sessions that started a game'],
  ['Opt-in browsers',d.linked?num(d.visitors):'—',d.linked?num(d.browsers)+' played · Opt-in only':'No opt-in visits yet']]
 if(d.sessions)cards(metrics)
 else el('p','Waiting for visits with internal traffic filters enabled.',root,'historyNote')
 const detail=el('div','',root,'auditInfo')
 if(d.sessions&&game.value==='all')el('p','Play sessions by game · Battle '+num(d.battle)+' · Racer '+num(d.race)+'. A session can include both.',detail)
 if(d.sessions)el('p','Visitor tracking covers '+num(d.linked)+' of '+num(d.sessions)+' sessions'+'. Session-only guests cannot be counted individually.',detail)
 if(d.participants!=null)el('p','Accounts with a cloud save or daily completion · '+num(d.participants)+' in this period, excluding the owner.',detail)
 if(d.legacy)el('p','Historical or excluded sessions omitted · '+num(d.legacy),detail)
 if(d.sessions&&d.memberPlays!=null){
  const split=el('section','',root,'growthSplit')
  const measures=(title,items)=>{
   const box=el('article','',split)
   el('h2',title,box)
   for(const [label,value] of items){
    const line=el('div','',box,'measure')
    el('span',label,line)
    el('b',value,line)
   }
  }
  measures('Visits before play',[
   ['No click or start',num(d.quiet)],
   ['Clicked without starting',num(d.sessions-d.quiet-d.playing)],
   ['Mobile starts',num(d.mobilePlays)+' / '+num(d.mobile)+' visits'],
   ['Median time to first start',d.medianSeconds==null?'—':num(d.medianSeconds)+'s']])
  measures('Play sessions',[
   ['Signed-in play',num(d.memberPlays)],
   ['Guest play only',num(d.playing-d.memberPlays)],
   ['Used one-tap play',num(d.quick)],
   ['All play sessions',num(d.playing)]])
 }
 const privacy=el('details','',root,'exclusions')
 el('summary','How counting works & test traffic',privacy)
 el('p','A registered user is a non-owner account that has signed in. Guests can play without an account. Sessions expire after 30 minutes of inactivity. One person can use multiple browsers or sessions.',privacy)
 el('p','A signed-in start takes priority over guest starts in the same visit. Clicks include taps and keyboard activation. Time to play includes navigation and is capped at one hour. Visits are not verified people.',privacy)
 el('p','The owner, preview builds, known automation and marked QA tabs are excluded. Use ?internal=codex or ?internal=1 on the first URL of every test tab. Unmarked guests can still include staff and bots.',privacy)
 const label=el('label','',privacy)
 const input=el('input','',label)
 input.type='checkbox'
 label.append('Exclude this browser even when signed out')
 const status=el('p','',privacy)
 status.setAttribute('role','status')
 try{input.checked=localStorage.getItem('orb.internal')==='1'}catch{input.disabled=true;status.textContent='Browser storage unavailable.'}
 input.onchange=()=>{
  try{
   if(input.checked)localStorage.setItem('orb.internal','1')
   else localStorage.setItem('orb.internal','0')
   status.textContent=input.checked?'Browser excluded from Studio activity.':'Signed-out activity can count again. Signed-in owner activity stays excluded.'
  }catch{input.checked=!input.checked;status.textContent='Could not save this setting.'}
 }
}

function studio(d){
 const e=d.events||{}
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
 cards([['Registered accounts',num(d.accounts),num(d.newAccounts)+' new'],['Community posts',num(d.posts),'Excludes Studio picks'],['Cloud saves',num(d.saves),'Signed-in players'],['Remixes',num(e.remix||0),'From the feed']])
 action('Explore retention →',()=>$('#growthTab').click())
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
 const query=new URLSearchParams()
 if(game.value!=='all'&&page!==3)query.set('game',game.value)
 if(days.value!=='30')query.set('days',days.value)
 history.replaceState(null,'','/admin'+(query.size?'?'+query:'')+routes[page])
 root.textContent='Loading…'
 game.hidden=page===3
 $('#reload').disabled=true
 document.body.classList.toggle('racing',game.value==='race'&&page!==3)
 try{
  if(!(await db.auth.getSession()).data.session){
   root.textContent=''
   el('p','Sign in with the Orb Studio owner account to view reports.')
   action('Sign in with Google',async()=>{
    sessionStorage.setItem('orb.return',location.pathname+location.search+location.hash)
    const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/?saved=1'}})
    if(error)el('p','Sign-in unavailable. Please retry.')
   })
   return
  }
  // Direct admin visits may confirm an owner after a guest landing in this tab.
  if(!window.orbInternal()){
   const prior=sessionStorage.getItem('orb.sid')
   if(prior&&+sessionStorage.getItem('orb.last')>Date.now()-1800000){
    const screened=await db.rpc('orb_screen_visit',{p_sid:prior})
    if(id!==revision)return
    if(screened.data===true)sessionStorage.removeItem('orb.sid')
   }
  }
  const {data,error}=await db.rpc(page===6?'orb_audience':page===5?'orb_player_report':page===4?'orb_growth':'orb_insights',{p_game:page===3?'all':game.value,p_days:+days.value})
  if(id!==revision)return
  if(error)throw Error(error.code==='42501'?'Owner access required. Switch accounts in Saved.':'Reports are unavailable. Please retry.')
  window.orbOwnerBrowser()
  $('#controls').hidden=$('#views').hidden=false
  $('#tabs').hidden=page===6
  views.forEach((v,i)=>v.setAttribute('aria-pressed',i===Number(page!==6)))
  root.replaceChildren()
  if(page===6)overview(data)
  else if(page===5)playerReport(data)
  else if(page===3)await youtube(id)
  else if(page===4){
   growth(data)
   if(game.value==='all'){
    const result=await db.rpc('orb_first_players',{p_days:+days.value})
    if(id===revision&&!result.error&&result.data?.players!=null)firstPlayers(result.data)
   }
  }
  else studio(data)
  if(id===revision&&page!==6&&page!==5&&page!==3)el('p','Studio sessions exclude legacy and internal traffic. Watching a feed clip alone does not count as play.',root,'historyNote')
 }catch(e){if(id===revision){root.textContent=e.message;action('Retry',load)}}finally{if(id===revision)$('#reload').disabled=false}
}
const views=Array.from($('#views').querySelectorAll('button'))
views[0].onclick=()=>{page=6;load()}
views[1].onclick=()=>{if(page===6)tabs[5].click()}
const tabs=Array.from($('#tabs').querySelectorAll('button'))
$('#tabs').insertBefore($('#growthTab'),tabs[1])
$('#tabs').insertBefore($('#playersTab'),tabs[0])
tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===page))
tabs.forEach((b,i,all)=>b.onclick=()=>{
 page=i

 all.forEach(t=>t.setAttribute('aria-pressed',t===b))
 load()
})
game.onchange=days.onchange=$('#reload').onclick=load
function clearReports(){
 revision++
 root.replaceChildren()
 $('#controls').hidden=$('#tabs').hidden=$('#views').hidden=true
}
let account,initialized=false
db.auth.onAuthStateChange((event,session)=>{
 const next=session?.user?.id
 const changed=event==='SIGNED_OUT'||(initialized&&next!==account)
 initialized=true
 account=next
 if(changed){
  clearReports()
  setTimeout(load,0)
 }
})
addEventListener('pagehide',clearReports)
addEventListener('pageshow',e=>{if(e.persisted)load()})
load()

function growth(d){
 const s=d.sessions,w=d.weeks,groups=d.cohorts||[],all=groups.find(x=>x.kind==='total')
 const rate=(row,n)=>pct(row?.['r'+n],row?.['n'+n])
 const sample=(row,n)=>row?.['n'+n]?num(row['r'+n])+' of '+num(row['n'+n]):'No mature cohort'
 const names={race:'Orb Racer',battle:'Orb Battle',studio:'Studio',matchup:'Matchup',library:'Video library',feed:'Watch feed',rankings:'Rankings',daily:'Daily challenge',community:'Community',youtube:'YouTube'}
 const label=k=>Object.hasOwn(names,k)?names[k]:k
 const title=el('section','',root,'growthTitle')
 el('h2','Growth & retention',title)
 el('span',d.today+' UTC · Today is partial',title)
 const change=w.prior?(w.recent>w.prior?'+':'')+pct(w.recent-w.prior,w.prior):'No comparison yet'
 cards([['Sessions',num(s.total),num(s.played)+' played · '+pct(s.played,s.total)],
 ['Last 7 full days',num(w.recent),change+' · prior week '+num(w.prior)],
 ['Opt-in browsers',num(d.browsers),num(s.opted)+' of '+num(s.total)+' sessions linked'],
 ['Came back',d.browsers?num(d.returning):'—',d.browsers?pct(d.returning,d.browsers)+' of opt-in browsers':'Waiting for opt-ins']])
 el('p','A return means activity on a later UTC date. First seen uses up to 120 days of history in the selected game. The combined view counts each browser once and includes cross-game returns.')
 const timeline=new Map(d.trend?.map(x=>[x.d,x]))
 const end=Date.parse(d.today)
 const metrics={Sessions:4,'Played sessions':5,'YouTube sessions':6}
 if(d.browsers)Object.assign(metrics,{'Returning browsers':1,'New browsers':2,'Returned and played':3})
 graph(Array.from({length:+days.value},(_,i)=>{
   const date=new Date(end-(days.value-1-i)*86400000).toISOString().slice(0,10)
   const t=timeline.get(date)
   return [date,t?.returning_count||0,t?.fresh||0,t?.replaying||0,t?.sessions||0,t?.playing||0,t?.youtube||0]
  }),metrics)
 if(!d.browsers){
  const empty=el('article','',root,'emptyGrowth')
  el('h2','Waiting for opt-in visits',empty)
  el('p','Session totals still include anonymous visits. Cross-day metrics require “Include return visits” in Settings → Feedback & privacy. Session-only visits never count as new or returning browsers.',empty)
 }
 const counts=[['Started a simulation',s.played],['Played and reached a result',s.results],['Saved',s.saved],['Shared',s.shared],['Opened YouTube',s.outbound]]
 const split=el('section','',root,'growthSplit')
 function meters(title,rows,total,note){
  const box=el('article','',split)
  el('h2',title,box)
  el('p',note,box)
  for(const [key,n] of rows){
   const item=el('div','',box,'meter')
   el('span',key,item)
   el('b',num(n)+' · '+pct(n,total),item)
   const bar=el('div','',item)
   bar.style.setProperty('--fill',total?100*n/total+'%':'0%')
  }
 }
 meters('Session activity',counts,s.total,'Share of all sessions. Results include skips.')
 meters('Daily challenges',[['Visited',s.daily],['Completed',s.completed],['Copied an invite',s.invited],['Requested a reminder',s.reminded]],s.total,'Share of all sessions. Skips earn no completion.')
 el('p',num(s.calendar)+' sessions arrived via calendar links. '+num(s.referred)+' arrived via daily invites. '+num(s.converted)+' started playing ('+pct(s.converted,s.referred)+'). YouTube clicks and calendar downloads measure intent only.')
 const cohort=el('article','',root,'cohort')
 el('h2','Who returns?',cohort)
 el('p','Exact days after first visit. Each percentage uses only browsers whose entire return day has passed. A dash means no eligible sample. Choose 90 days for Day 30.',cohort)
 const summary=el('section','',cohort,'rates')
 for(const n of [1,7,30]){
  const cell=el('div','',summary)
  el('small','Day '+n,cell)
  el('strong',rate(all,n),cell)
  el('span',sample(all,n),cell)
 }
 if(all){
  const options={week:'First week',action:'First-day activity',source:'First source',entry:'First page',device:'Device',game:'First game',video:'YouTube entry'}
  const chooser=el('select','',cohort)
  chooser.setAttribute('aria-label','Group retention by')
  for(const [key,value] of Object.entries(options))chooser.add(new Option(value,key))
  const panel=el('section','',cohort)
  chooser.onchange=()=>{
   const k=chooser.value
   panel.replaceChildren()
   const rows=groups.filter(x=>x.kind===k)
   if(k==='week')rows.sort((a,b)=>b.label.localeCompare(a.label))
   const mat=rows.map(row=>[label(row.label),row.n,...[1,7,30].map(n=>{
    const item=document.createElement('span')
    item.className='heat'
    const size=row['n'+n]
    item.textContent=rate(row,n)
    if(size){
     item.style.setProperty('--intensity',Math.round(5+40*row['r'+n]/size)+'%')
     el('small',sample(row,n),item)
    }
    return item
   })])
   table(options[k],['Group','New','Day 1','Day 7','Day 30'],mat,panel)
   el('p',(k==='week'?'Weeks start Monday. ':k==='action'?'One browser can appear under several actions. ':k==='video'?'Only the first tagged landing counts. ':'')+'Small samples vary widely. These patterns cannot establish cause.',panel)
  }
  chooser.onchange()
 }
 if(d.returns?.length){
  table('First page on return days',['Page','Browser-days','Played that day','Play rate'],d.returns.map(t=>[label(t.entry),t.visits,t.plays,pct(t.plays,t.visits)]))
  el('p','Each returning browser counts once per day. A play can happen anywhere later that day.')
 }
}

function firstPlayers(data){
 const box=el('article','',root,'firstPlayers')
 root.querySelector('.growthTitle').after(box)
 el('small','First 100 · Both games',box)
 el('h2',num(data.players)+' / 100 opt-in browsers started a run',box)
 const bar=el('progress','',box)
 bar.max=100
 bar.value=data.players
 bar.setAttribute('aria-label','Opt-in players toward 100')
 el('p',num(data.battle)+' Battle · '+num(data.race)+' Racer · '+num(data.starts)+' play sessions including session-only visits. The selected window starts no earlier than campaign launch on Dec 21. Counts exclude passive feed views. Browsers can overlap across games and do not verify individual people.',box)
 if(data.sources?.length)table('Double Pick',['Source','Campaign','Visits','Duel starts','Both started','Shares'],data.sources.map(x=>[x.source,x.campaign,x.visits,x.duels,x.both_games,x.shares]),box)
 el('p','Double Pick counts sessions per campaign. A copied link counts as a share. Friend visits appear under dp_friend.',box)
 const link=el('a','Open Double Pick ↗',box)
 link.href='/picks'
}
